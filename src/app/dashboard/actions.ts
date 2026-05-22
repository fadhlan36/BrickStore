"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";

// ─────────────────────────────────────────────
// PRODUCT ACTIONS
// ─────────────────────────────────────────────

export async function upsertProduct(formData: FormData) {
    const supabase = await createClient();

    const id = formData.get("id") as string | null;
    const name = formData.get("name") as string;
    const set_num = formData.get("set_num") as string;
    const price = parseInt(formData.get("price") as string) || 0;
    const stock = parseInt(formData.get("stock") as string) || 0;
    const category = formData.get("category") as string;
    const description = formData.get("description") as string;
    const current_image_url = formData.get("current_image_url") as string;
    const imageFile = formData.get("image") as File | null;

    let image_url = current_image_url;

    if (imageFile && imageFile.size > 0 && imageFile.name !== "undefined") {
        const fileExt = imageFile.name.split(".").pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

        const { data: uploadData, error: uploadError } = await supabase.storage
            .from("products")
            .upload(fileName, imageFile);

        if (uploadError)
            throw new Error("Gagal upload gambar: " + uploadError.message);

        const { data: publicUrlData } = supabase.storage
            .from("products")
            .getPublicUrl(uploadData.path);

        image_url = publicUrlData.publicUrl;
    }

    const productData: any = {
        name,
        set_num,
        price,
        stock,
        category,
        description,
        image_url,
        updated_at: new Date().toISOString(),
    };

    if (id) {
        const { error } = await supabase
            .from("products")
            .update(productData)
            .eq("id", id);
        if (error) throw new Error("Update gagal: " + error.message);
    } else {
        const { error } = await supabase
            .from("products")
            .insert([{ ...productData, is_active: true }]);
        if (error) throw new Error("Insert gagal: " + error.message);
    }

    revalidatePath("/dashboard");
}

export async function deleteProduct(id: string) {
    const supabase = await createClient();

    const { data: product } = await supabase
        .from("products")
        .select("image_url")
        .eq("id", id)
        .single();

    const { error: dbError } = await supabase
        .from("products")
        .delete()
        .eq("id", id);

    if (dbError) throw new Error("Gagal menghapus data: " + dbError.message);

    if (product?.image_url) {
        const fileName = product.image_url.split("/").pop();
        if (fileName) {
            await supabase.storage.from("products").remove([fileName]);
        }
    }

    revalidatePath("/dashboard");
}

// ─────────────────────────────────────────────
// ORDER ACTIONS
// ─────────────────────────────────────────────

export async function getOrders() {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from("orders")
        .select(`*, profiles(full_name, email)`)
        .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);
    return data;
}

export async function processPaidOrder({
    orderUuid,
    items,
}: {
    orderUuid: string;
    items: {
        id: string;
        product_id?: string;
        quantity: number;
        price: number;
    }[];
}) {
    const supabaseAdmin = createAdminClient();

    // 1. Update order → paid
    const { error: updateError } = await supabaseAdmin
        .from("orders")
        .update({
            payment_status: "paid",
            status: "processing",
            updated_at: new Date().toISOString(),
        })
        .eq("id", orderUuid);

    if (updateError)
        throw new Error("Gagal update status order: " + updateError.message);

    // 2. Insert order_items + kurangi stock via DB function
    const { error: fnError } = await supabaseAdmin.rpc("process_paid_order", {
        p_order_id: orderUuid,
        p_items: items.map((item) => ({
            product_id: item.product_id || item.id,
            quantity: item.quantity,
            price: item.price,
        })),
    });

    if (fnError)
        throw new Error("Gagal proses items/stock: " + fnError.message);

    revalidatePath("/dashboard");
}