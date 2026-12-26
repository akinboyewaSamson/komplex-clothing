
import { NextResponse } from "next/server";

import { createSupabaseServerClient } from "@/lib/supabase/auth-server";
import { supabaseAdmin } from "@/lib/supabase/server";

const ORDER_NUMBER_REGEX = /^KPX-[A-F0-9]{12}$/i;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ orderNumber: string }> },
) {
  try {
    const { orderNumber } = await params;
    const normalizedOrderNumber = orderNumber.trim();

    if (!ORDER_NUMBER_REGEX.test(normalizedOrderNumber)) {
      return NextResponse.json(
        { error: "Invalid order reference." },
        { status: 400 },
      );
    }

    // Identify the customer from their authenticated session.
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Please sign in to view this order." },
        { status: 401 },
      );
    }

    // Retrieve the order only if it belongs to the authenticated customer.
    const { data, error } = await supabaseAdmin
      .from("orders")
      .select(`
        id,
        order_number,
        first_name,
        last_name,
        email,
        delivery_address,
        delivery_city,
        delivery_state,
        subtotal,
        delivery_fee,
        total,
        payment_status,
        order_status,
        created_at,
        items:order_items (
          id,
          product_name,
          size,
          color_name,
          unit_price,
          quantity,
          line_total
        )
      `)
      .eq("order_number", normalizedOrderNumber)
      .eq("customer_id", user.id)
      .maybeSingle();

    if (error) {
      console.error("Order retrieval failed:", error.message);

      return NextResponse.json(
        { error: "We couldn't retrieve this order. Please try again." },
        { status: 500 },
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "We couldn't find this order in your account." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      order: {
        orderId: data.id,
        orderNumber: data.order_number,
        customer: {
          firstName: data.first_name,
          lastName: data.last_name,
          email: data.email,
          address: data.delivery_address,
          city: data.delivery_city,
          state: data.delivery_state,
        },
        subtotal: data.subtotal,
        deliveryFee: data.delivery_fee,
        total: data.total,
        paymentStatus: data.payment_status,
        orderStatus: data.order_status,
        createdAt: data.created_at,
        items: data.items ?? [],
      },
    });
  } catch (error) {
    console.error("Authenticated order retrieval error:", error);

    return NextResponse.json(
      { error: "Something went wrong while retrieving your order." },
      { status: 500 },
    );
  }
}
