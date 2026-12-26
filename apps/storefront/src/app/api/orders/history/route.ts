import { NextResponse } from "next/server";

import { createSupabaseServerClient } from "@/lib/supabase/auth-server";
import { supabaseAdmin } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "You must be signed in to view your orders." },
        { status: 401 },
      );
    }

    const { data, error } = await supabaseAdmin
      .from("orders")
      .select(`
        id,
        order_number,
        subtotal,
        delivery_fee,
        total,
        payment_status,
        order_status,
        created_at
      `)
      .eq("customer_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Failed to retrieve order history:", error);

      return NextResponse.json(
        { error: "We couldn't retrieve your orders. Please try again." },
        { status: 500 },
      );
    }

    const orders = (data ?? []).map((order) => ({
      orderId: order.id,
      orderNumber: order.order_number,
      subtotal: Number(order.subtotal),
      deliveryFee: Number(order.delivery_fee),
      total: Number(order.total),
      paymentStatus: order.payment_status,
      orderStatus: order.order_status,
      createdAt: order.created_at,
    }));

    return NextResponse.json({ orders });
  } catch {
    return NextResponse.json(
      { error: "Something went wrong while retrieving your orders." },
      { status: 500 },
    );
  }
}
