// src/app/api/orders/route.ts
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function PATCH(req: Request) {
    try {
        const supabaseAdmin = createAdminClient();
        const body = await req.json();
        const { orderId } = body;

        if (!orderId) {
            return NextResponse.json({ error: "Order ID tidak ditemukan" }, { status: 400 });
        }

        // UPDATE status berdasarkan order_id_midtrans
        const { data: order, error: orderError } = await supabaseAdmin
            .from("orders")
            .update({
                status: "paid",
                payment_status: "paid",
                updated_at: new Date().toISOString(), // Gunakan ISOString agar valid di Postgres
            })
            .eq("order_id_midtrans", orderId)
            .select()
            .single();

        if (orderError) {
            console.error("DATABASE UPDATE ERROR:", orderError);
            return NextResponse.json({ error: "Gagal update status order", detail: orderError.message }, { status: 500 });
        }

        return NextResponse.json({ success: true, data: order });

    } catch (error: any) {
        console.error("ORDER PATCH ERROR:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}