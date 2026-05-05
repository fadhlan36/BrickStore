import { NextResponse } from "next/server";
import { Resend } from "resend";
import { orderConfirmationHTML } from "@/lib/email/orderConfirmation";
import { createAdminClient } from "@/lib/supabase/admin";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { orderUuid, items } = body;

        // Ambil token dari header Authorization
        const authHeader = req.headers.get("authorization");
        if (!authHeader) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const supabaseAdmin = createAdminClient();

        // Verifikasi user
        const {
            data: { user },
            error: userError,
        } = await supabaseAdmin.auth.getUser(authHeader.replace("Bearer ", ""));

        if (userError || !user) {
            return NextResponse.json({ error: "User tidak valid" }, { status: 401 });
        }

        // Ambil data order + profile
        const { data: order } = await supabaseAdmin
            .from("orders")
            .select("*, profiles(full_name, email)")
            .eq("id", orderUuid)
            .single();

        if (!order) {
            return NextResponse.json({ error: "Order tidak ditemukan" }, { status: 404 });
        }

        const customerName = order.profiles?.full_name || "Pelanggan";
        const customerEmail = process.env.RESEND_TEST_EMAIL || order.profiles?.email || user.email;

        if (!customerEmail) {
            return NextResponse.json({ error: "Email tidak ditemukan" }, { status: 400 });
        }

        // Kirim email
        const { data, error } = await resend.emails.send({
            from: process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev",
            to: process.env.RESEND_TEST_EMAIL || customerEmail,
            subject: `✅ Pesanan ${order.order_id_midtrans} Berhasil Dibayar!`,
            html: orderConfirmationHTML({
                customerName,
                orderId: order.order_id_midtrans,
                items,
                totalAmount: order.total_amount,
                shippingAddress: order.shipping_address,
            }),
        });

        if (error) {
            console.error("[Send Email] Resend error:", error);
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        console.log("[Send Email] ✅ Email terkirim ke:", customerEmail);
        return NextResponse.json({ success: true, emailId: data?.id });
    } catch (error: any) {
        console.error("[Send Email] Fatal:", error.message);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}