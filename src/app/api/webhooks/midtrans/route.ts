import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import crypto from "crypto";

export async function POST(req: Request) {
    try {
        const body = await req.json();
        console.log("[Midtrans Webhook] Payload:", JSON.stringify(body));

        const {
            order_id,
            status_code,
            gross_amount,
            signature_key,
            transaction_status,
            fraud_status,
        } = body;

        // Verifikasi signature
        const expectedSignature = crypto
            .createHash("sha512")
            .update(order_id + status_code + gross_amount + process.env.MIDTRANS_SERVER_KEY!)
            .digest("hex");

        if (expectedSignature !== signature_key) {
            console.error("[Midtrans Webhook] Signature tidak valid!");
            return NextResponse.json({ message: "Invalid Signature" }, { status: 400 });
        }

        let orderStatus = "pending";
        let paymentStatus = "unpaid";

        if (
            transaction_status === "settlement" ||
            (transaction_status === "capture" && fraud_status === "accept")
        ) {
            orderStatus = "processing";
            paymentStatus = "paid";
        } else if (["cancel", "deny", "expire"].includes(transaction_status)) {
            orderStatus = "cancelled";
            paymentStatus = "failed";
        }

        const { error } = await createAdminClient()
            .from("orders")
            .update({
                status: orderStatus,
                payment_status: paymentStatus,
                updated_at: new Date().toISOString(),
            })
            .eq("order_id_midtrans", order_id);

        if (error) {
            console.error("[Midtrans Webhook] DB Error:", error.message);
            return NextResponse.json({ message: "Update Failed" }, { status: 500 });
        }

        console.log(`[Midtrans Webhook] ✅ ${order_id} → ${paymentStatus}`);
        return NextResponse.json({ message: "OK" }, { status: 200 });
    } catch (error: any) {
        console.error("[Midtrans Webhook] Fatal:", error.message);
        return NextResponse.json({ message: error.message }, { status: 500 });
    }
}