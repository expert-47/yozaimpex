import { NextResponse, type NextRequest } from "next/server";
import type { OrderItem, SavedAddress } from "@/types/store";
import { createAdminClient } from "@/utils/supabase/admin";
import { createClient } from "@/utils/supabase/server";

interface CreateOrderBody {
  customerEmail?: string;
  customerName?: string;
  shippingAddress?: SavedAddress;
  paymentMethod?: "cod" | "card";
  items?: OrderItem[];
  subtotal?: number;
  deliveryFee?: number;
  total?: number;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CreateOrderBody;
    const email = (body.customerEmail || "").trim().toLowerCase();
    const name = (body.customerName || "").trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "A valid email address is required." },
        { status: 400 }
      );
    }
    if (!name || !body.shippingAddress?.address || !body.items?.length) {
      return NextResponse.json(
        { error: "Incomplete order details." },
        { status: 400 }
      );
    }

    // Attach authenticated user id if signed in
    let userId: string | null = null;
    try {
      const supabase = await createClient();
      const { data } = await supabase.auth.getUser();
      userId = data.user?.id ?? null;
    } catch {
      userId = null;
    }

    const subtotal = body.items.reduce(
      (sum, item) => sum + Number(item.price) * Number(item.quantity),
      0
    );
    const deliveryFee = Number(body.deliveryFee) || 0;
    const total = subtotal + deliveryFee;
    const now = new Date().toISOString();
    const orderNumber = `YZ-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

    const admin = createAdminClient();
    const { data: inserted, error } = await admin
      .from("orders")
      .insert({
        order_number: orderNumber,
        user_id: userId,
        customer_email: email,
        customer_name: name,
        shipping_address: body.shippingAddress,
        payment_method: body.paymentMethod === "card" ? "card" : "cod",
        items: body.items,
        subtotal,
        delivery_fee: deliveryFee,
        total,
        status: "pending",
        status_history: [
          { status: "pending", note: "Order received", updatedAt: now },
        ],
      })
      .select()
      .single();

    if (error || !inserted) {
      return NextResponse.json(
        { error: error?.message || "Failed to save order." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      id: inserted.id,
      orderNumber: inserted.order_number,
      uid: inserted.user_id,
      customerEmail: inserted.customer_email,
      customerName: inserted.customer_name,
      shippingAddress: inserted.shipping_address,
      paymentMethod: inserted.payment_method,
      items: inserted.items,
      subtotal: Number(inserted.subtotal),
      deliveryFee: Number(inserted.delivery_fee),
      total: Number(inserted.total),
      status: inserted.status,
      statusHistory: inserted.status_history,
      createdAt: inserted.created_at,
      updatedAt: inserted.updated_at,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create order." },
      { status: 500 }
    );
  }
}
