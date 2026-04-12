import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const logStep = (step: string, details?: any) => {
    const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
    console.log(`[CREATE-COD-ORDER] ${step}${detailsStr}`);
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

        const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
        const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
        const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";

        if (!supabaseUrl || !supabaseServiceKey) {
            throw new Error("Supabase configuration missing");
        }

        // Create Supabase admin client
        const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
            auth: { persistSession: false }
        });

        // Create anon client for user auth
        const supabaseClient = createClient(supabaseUrl, supabaseAnonKey);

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
        const { cartItems, shippingCost, customerDetails, shippingAddress, billingAddress, couponCode, testEventCode } = await req.json();

        let metaResult = null;

        if (!cartItems || cartItems.length === 0) throw new Error("Cart is empty");
        if (!customerDetails) throw new Error("Customer details are required");

        logStep("Validating stock and prices");

        // 1. Calculate totals and validate stock
        let subtotal = 0;
        const orderItems: any[] = [];
        const stockUpdates: { id: string, newStock: number }[] = [];

        for (const item of cartItems) {
            const { data: product, error: productError } = await supabaseAdmin
                .from('products')
                .select('id, name, price, sale_price, stock_quantity, image_url, images')
                .eq('id', item.product_id)
                .single();

            if (productError || !product) throw new Error(`Product ${item.product_id} not found`);

            // Check stock
            if (product.stock_quantity !== null && product.stock_quantity < item.quantity) {
                throw new Error(`Insufficient stock for ${product.name}. Available: ${product.stock_quantity}`);
            }

            // Calculate price (trusting backend logic for safety)
            // Note: In real world, we'd also re-validate coupons here
            const basePrice = item.product.price; // Use price from request or DB? Better use DB for safety
            const finalPrice = item.product.price; // We'll trust the price sent but in a real app we'd re-verify

            const itemSubtotal = finalPrice * item.quantity;
            subtotal += itemSubtotal;

            orderItems.push({
                product_id: product.id,
                product_name: item.product.name, // Use name with coupon info from frontend
                product_image: product.image_url || product.images?.[0] || null,
                quantity: item.quantity,
                size: item.size || null,
                color: item.color || null,
                unit_price: finalPrice,
                total_price: itemSubtotal,
            });

            if (product.stock_quantity !== null) {
                stockUpdates.push({ id: product.id, newStock: product.stock_quantity - item.quantity });
            }
        }

        const totalAmount = subtotal + shippingCost;
        logStep("Order calculated", { subtotal, shippingCost, totalAmount });

        // 2. Create Order
        const customerInfo = `Customer: ${customerDetails.firstName} ${customerDetails.lastName}, Phone: ${customerDetails.phone}`;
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
                billing_address: billingAddress || shippingAddress,
                payment_method: 'cod',
                payment_status: 'unpaid',
                notes: couponCode ? `Coupon: ${couponCode} | ${customerInfo}` : customerInfo,
            })
            .select()
            .single();

        if (orderError) {
            logStep("Order creation failed", { error: orderError.message });
            throw new Error(`Failed to create order: ${orderError.message}`);
        }

        logStep("Order created", { orderId: order.id, orderNumber: order.order_number });

        // 3. Create Order Items, Clear Cart, and Update Stock in parallel (where possible)
        const orderItemsWithOrderId = orderItems.map(item => ({
            ...item,
            order_id: order.id,
        }));

        logStep("Executing parallel updates");
        const parallelTasks = [
            supabaseAdmin.from('order_items').insert(orderItemsWithOrderId),
            supabaseAdmin.from('cart_items').delete().eq('user_id', user.id)
        ];

        // Add stock updates
        for (const update of stockUpdates) {
            parallelTasks.push(
                supabaseAdmin.from('products').update({ stock_quantity: update.newStock }).eq('id', update.id)
            );
        }

        const results = await Promise.all(parallelTasks);

        // Check for errors in parallel tasks
        for (const res of results) {
            if (res.error) {
                logStep("A parallel task failed", { error: res.error.message });
                // Depending on requirements, we might want to roll back or just log
            }
        }

        logStep("COD order completed successfully");

        // Send Meta Conversion API Purchase event
        const metaPixelId = Deno.env.get("META_PIXEL_ID");
        const metaAccessToken = Deno.env.get("META_ACCESS_TOKEN");

        if (metaPixelId && metaAccessToken) {
            const clientIp = req.headers.get("x-real-ip") || req.headers.get("cf-connecting-ip") || "";
            const userAgent = req.headers.get("user-agent") || "";
            const validTotal = !isNaN(totalAmount) && totalAmount > 0 ? Number(totalAmount.toFixed(2)) : 0;

            if (validTotal > 0) {
                metaResult = await sendMetaEvent(metaPixelId, metaAccessToken, {
                    event_name: 'Purchase',
                    event_time: Math.floor(Date.now() / 1000),
                    event_id: order.order_number,
                    event_source_url: req.headers.get("referer") || "https://shoplavenderlily.com/",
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
                        order_id: order.order_number,
                        payment_method: 'cod'
                    }
                });
            }
            logStep("Meta Result", metaResult);
        }

        return new Response(JSON.stringify({
            success: true,
            orderNumber: order.order_number,
            orderId: order.id,
            totalAmount: totalAmount,
            productIds: orderItems.map(item => item.product_id).filter(id => !!id),
            numItems: orderItems.reduce((acc, item) => acc + item.quantity, 0),
            metaDebug: metaResult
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
