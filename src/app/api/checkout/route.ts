import { NextResponse } from "next/server";
// @ts-ignore
import Midtrans from "midtrans-client";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { items, totalAmount, shippingAddress } = body;

        if (!items || items.length === 0) {
            return NextResponse.json({ error: "Cart kosong" }, { status: 400 });
        }

        // Ambil token dari header Authorization
        const authHeader = req.headers.get("authorization");
        if (!authHeader) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const supabaseAdmin = createAdminClient();

        // Verifikasi user dari token
        const {
            data: { user },
            error: userError,
        } = await supabaseAdmin.auth.getUser(authHeader.replace("Bearer ", ""));

        if (userError || !user) {
            return NextResponse.json({ error: "User tidak valid" }, { status: 401 });
        }

        // Setup Midtrans
        const snap = new Midtrans.Snap({
            isProduction: false, // ganti true saat production
            serverKey: process.env.MIDTRANS_SERVER_KEY || "",
        });

        const orderIdMidtrans = `ORDER-${Date.now()}`;

        // Insert order awal — status masih pending/unpaid
        // Stock belum dikurangi di sini
        const { data: newOrder, error: dbError } = await supabaseAdmin
            .from("orders")
            .insert([
                {
                    user_id: user.id,
                    order_id_midtrans: orderIdMidtrans,
                    total_amount: Math.round(totalAmount),
                    status: "pending",
                    payment_status: "unpaid",
                    shipping_address: shippingAddress,
                },
            ])
            .select()
            .single();

        if (dbError || !newOrder) {
            console.error("DATABASE INSERT ERROR:", dbError);
            return NextResponse.json(
                { error: "Gagal membuat order", detail: dbError?.message },
                { status: 500 }
            );
        }

        // Buat transaksi Midtrans
        const transaction = await snap.createTransaction({
            transaction_details: {
                order_id: orderIdMidtrans,
                gross_amount: Math.round(totalAmount),
            },
            item_details: items.map((item: any) => ({
                id: String(item.id),
                price: Math.round(item.price),
                quantity: item.quantity,
                name: item.name.substring(0, 50),
            })),
        });

        // Simpan snap_token ke order
        await supabaseAdmin
            .from("orders")
            .update({ snap_token: transaction.token })
            .eq("id", newOrder.id);

        return NextResponse.json({
            token: transaction.token,
            orderId: orderIdMidtrans,
            orderUuid: newOrder.id, // UUID order — dipakai di onSuccess untuk update status & stock
        });
    } catch (error: any) {
        console.error("CHECKOUT ERROR:", error);
        return NextResponse.json(
            { error: "Gagal memproses checkout", detail: error.message },
            { status: 500 }
        );
    }
}