import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@17.1.0?target=deno";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[VERIFY-PAYMENT] ${step}${detailsStr}`);
};

async function sendMetaEvent(pixelId: string, accessToken: string, eventData: any) {
  try {
    // Extract test_event_code from eventData - it must be at TOP LEVEL of request, NOT inside data[]
    const { test_event_code, ...cleanEventData } = eventData;
    const body: any = {
      data: [cleanEventData],
    };
    // Only include test_event_code if it has a value (top-level, not in data)
    const testCode = test_event_code || Deno.env.get("META_TEST_EVENT_CODE");
    if (testCode) body.test_event_code = testCode;

    const response = await fetch(`https://graph.facebook.com/v19.0/${pixelId}/events?access_token=${accessToken}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const result = await response.json();
    console.log(`[META CAPI] Response:`, JSON.stringify(result));
    return result;
  } catch (error) {
    console.error(`[META CAPI] Error:`, error);
    return null;
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");

    // Create Supabase client with service role for inserting orders
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    // Also create anon client for auth
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? ""
    );

    // Authenticate user
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header provided");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseAdmin.auth.getUser(token);
    if (userError) throw new Error(`Authentication error: ${userError.message}`);

    const user = userData.user;
    if (!user) throw new Error("User not authenticated");
    logStep("User authenticated", { userId: user.id });

    // Parse request body
    const { sessionId, testEventCode } = await req.json();
    if (!sessionId) throw new Error("Session ID is required");
    logStep("Verifying session", { sessionId, testEventCode });

    // Initialize Stripe and retrieve session
    const stripe = new Stripe(stripeKey, { apiVersion: "2024-11-20.acacia" });
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["line_items", "line_items.data.price.product"],
    });

    logStep("Session retrieved", {
      paymentStatus: session.payment_status,
      status: session.status
    });

    if (session.payment_status !== "paid") {
      return new Response(JSON.stringify({
        success: false,
        error: "Payment not completed"
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      });
    }

    // Check if order already exists for this session
    const { data: existingOrder } = await supabaseAdmin
      .from('orders')
      .select('id, order_number, total_amount')
      .eq('notes', `stripe_session:${sessionId}`)
      .single();

    if (existingOrder) {
      logStep("Order already exists", { orderId: existingOrder.id });
      return new Response(JSON.stringify({
        success: true,
        orderNumber: existingOrder.order_number,
        alreadyProcessed: true,
        totalAmount: existingOrder.total_amount
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    // Parse metadata
    const metadata = session.metadata || {};
    const customerDetails = metadata.customer_details ? JSON.parse(metadata.customer_details) : (session.customer_details || {});
    const shippingCost = parseFloat(metadata.shipping_cost || "0");

    // Get addresses from session if not in metadata
    const shippingAddress = metadata.shipping_address
      ? JSON.parse(metadata.shipping_address)
      : (session.shipping_details?.address || {});

    const billingAddress = metadata.billing_address
      ? JSON.parse(metadata.billing_address)
      : (session.customer_details?.address || {});

    // Calculate totals from line items
    const lineItems = session.line_items?.data || [];
    let subtotal = 0;
    const orderItems: any[] = [];

    for (const item of lineItems) {
      const product = item.price?.product as Stripe.Product;
      const productMetadata = product?.metadata || {};

      // Skip shipping line item
      if (product?.name === "Shipping") continue;

      const unitPrice = (item.price?.unit_amount || 0) / 100;
      const quantity = item.quantity || 1;
      subtotal += unitPrice * quantity;

      orderItems.push({
        product_id: productMetadata.product_id || null,
        product_name: product?.name || "Unknown Product",
        product_image: product?.images?.[0] || null,
        quantity: quantity,
        size: productMetadata.size || null,
        color: productMetadata.color || null,
        unit_price: unitPrice,
        total_price: unitPrice * quantity,
      });
    }

    const totalAmount = subtotal + shippingCost;
    logStep("Order calculated", { subtotal, shippingCost, totalAmount, itemCount: orderItems.length });

    // Create order - order_number is auto-generated by trigger
    const customerInfo = `Customer: ${session.customer_details?.name || 'N/A'}, Email: ${session.customer_details?.email || 'N/A'}`;
    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .insert({
        user_id: user.id,
        status: 'confirmed',
        subtotal: subtotal,
        shipping_cost: shippingCost,
        tax: 0,
        total_amount: totalAmount,
        shipping_address: shippingAddress,
        billing_address: billingAddress,
        payment_method: 'stripe',
        payment_status: 'paid',
        notes: `stripe_session:${sessionId} | ${customerInfo}`,
      })
      .select()
      .single();

    if (orderError) {
      logStep("Order creation failed", { error: orderError.message });
      throw new Error(`Failed to create order: ${orderError.message}`);
    }

    logStep("Order created", { orderId: order.id, orderNumber: order.order_number });

    // Create order items and clear cart in parallel
    const orderItemsWithOrderId = orderItems.map(item => ({
      ...item,
      order_id: order.id,
    }));

    logStep("Executing DB updates in parallel");
    const [itemsResult, cartResult] = await Promise.all([
      supabaseAdmin.from('order_items').insert(orderItemsWithOrderId),
      supabaseAdmin.from('cart_items').delete().eq('user_id', user.id)
    ]);

    if (itemsResult.error) logStep("Order items creation failed", { error: itemsResult.error.message });
    if (cartResult.error) logStep("Cart clear failed", { error: cartResult.error.message });

    logStep("Payment verified and order created successfully");

    // Send Meta Conversion API Purchase event
    const metaPixelId = Deno.env.get("META_PIXEL_ID");
    const metaAccessToken = Deno.env.get("META_ACCESS_TOKEN");

    if (metaPixelId && metaAccessToken) {
      const clientIp = req.headers.get("x-real-ip") || req.headers.get("cf-connecting-ip") || "";
      const userAgent = req.headers.get("user-agent") || "";
      const validTotal = !isNaN(totalAmount) && totalAmount > 0 ? Number(totalAmount.toFixed(2)) : 0;

      if (validTotal > 0) {
        await sendMetaEvent(metaPixelId, metaAccessToken, {
          event_name: 'Purchase',
          event_time: Math.floor(Date.now() / 1000),
          event_id: order.order_number,
          event_source_url: req.headers.get("referer") || "",
          action_source: 'website',
          test_event_code: testEventCode,
          user_data: {
            client_ip_address: clientIp,
            client_user_agent: userAgent,
            em: user.email ? [await hashData(user.email.toLowerCase().trim())] : undefined,
          },
          custom_data: {
            value: validTotal,
            currency: 'AED',
            content_type: 'product',
            content_ids: orderItems.map(item => item.product_id).filter(id => !!id),
            num_items: orderItems.reduce((acc, item) => acc + item.quantity, 0),
            order_id: order.order_number
          }
        });
      }
    }

    return new Response(JSON.stringify({
      success: true,
      orderNumber: order.order_number,
      orderId: order.id,
      totalAmount: totalAmount,
      productIds: orderItems.map(item => item.product_id).filter(id => !!id),
      numItems: orderItems.reduce((acc, item) => acc + item.quantity, 0)
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});

async function hashData(data: string) {
  const encoder = new TextEncoder();
  const dataUint8 = encoder.encode(data);
  const hashBuffer = await crypto.subtle.digest('SHA-256', dataUint8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}
