import { serve } from "https://deno.land/std@0.200.0/http/server.ts"
import Stripe from "https://esm.sh/stripe@17.1.0?target=deno"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.38.4"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const stripeKey = Deno.env.get('STRIPE_SECRET_KEY')
    if (!stripeKey) throw new Error('STRIPE_SECRET_KEY missing')

    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error('Supabase configuration missing')
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey)
    const stripe = new Stripe(stripeKey, { apiVersion: '2023-10-16' })

    const body = await req.json()
    const { cartItems, shippingCost, customerDetails, couponCode } = body

    // Authenticate user
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header provided");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await (createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY") ?? "")).auth.getUser(token);
    if (userError || !userData.user) throw new Error("User not authenticated");

    const user = userData.user;

    // Only apply backend first-order discount if NO coupon was already applied on the frontend.
    // If frontend already discounted the price (couponCode present), trust those prices as-is.
    let discountPercent = 0
    if (!couponCode) {
      const { data: existingOrders, error: orderError } = await supabase
        .from('orders')
        .select('id')
        .eq('user_id', user.id)
        .eq('payment_status', 'paid')
        .limit(1)

      if (!orderError && (!existingOrders || existingOrders.length === 0)) {
        // First purchase with no coupon — apply 10% first-order discount
        discountPercent = 10
      }
    }

    const line_items = cartItems.map((item: any) => {
      // Frontend already discounts price when a coupon is applied.
      // sale_price is set to the discounted value; fall back to price if not set.
      const basePrice = item.product.sale_price ?? item.product.price
      let unit_amount = Math.round(basePrice * 100)

      // Apply backend first-order discount (only runs when no frontend coupon)
      if (discountPercent > 0) {
        unit_amount = Math.round(unit_amount * (1 - discountPercent / 100))
      }

      return {
        price_data: {
          currency: 'aed',
          product_data: {
            name: `${item.product.name}${discountPercent > 0 ? ' (First Order 10% Off)' : ''}`,
            images: item.product.image_url ? [item.product.image_url] : [],
          },
          unit_amount,
        },
        quantity: item.quantity,
      }
    })


    if (shippingCost > 0) {
      line_items.push({
        price_data: {
          currency: 'aed',
          product_data: { name: 'Shipping' },
          unit_amount: Math.round(shippingCost * 100),
        },
        quantity: 1,
      });
    }

    const origin = req.headers.get('origin') || 'http://localhost:8080';

    const session = await stripe.checkout.sessions.create({
      line_items,
      mode: 'payment',
      customer_email: customerDetails?.email,
      metadata: {
        shipping_cost: shippingCost.toString(),
        customer_details: JSON.stringify(customerDetails),
        // Note: Stripe will capture the actual shipping address
        // We can also pass any other necessary info here
      },
      shipping_address_collection: {
        allowed_countries: ['AE'],
      },
      billing_address_collection: 'required',
      phone_number_collection: { enabled: true },
      success_url: `${origin}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout`,
    });

    return new Response(
      JSON.stringify({ url: session.url }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200
      }
    );

  } catch (error: any) {
    console.error("Backend Error:", error.message);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400
      }
    );
  }
})
