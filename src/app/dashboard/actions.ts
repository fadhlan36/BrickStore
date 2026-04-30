"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

/**
 * Fungsi untuk Menambah (Insert) atau Memperbarui (Update) Produk
 */
export async function upsertProduct(formData: FormData) {
    const supabase = await createClient();

    // 1. Ambil data dari FormData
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

    // 2. Logika Upload Image jika ada file baru yang diinput
    if (imageFile && imageFile.size > 0 && imageFile.name !== "undefined") {
        const fileExt = imageFile.name.split(".").pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

        const { data: uploadData, error: uploadError } = await supabase.storage
            .from("products")
            .upload(fileName, imageFile);

        if (uploadError) throw new Error("Gagal upload gambar: " + uploadError.message);

        const { data: publicUrlData } = supabase.storage
            .from("products")
            .getPublicUrl(uploadData.path);

        image_url = publicUrlData.publicUrl;
    }

    // 3. Siapkan objek data sesuai kolom tabel di database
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

    // 4. Operasi Database
    if (id) {
        // Jalankan Update
        const { error } = await supabase
            .from("products")
            .update(productData)
            .eq("id", id);

        if (error) throw new Error("Update gagal: " + error.message);
    } else {
        // Jalankan Insert Produk Baru
        const { error } = await supabase
            .from("products")
            .insert([{
                ...productData,
                is_active: true // Otomatis aktif saat pertama dibuat
            }]);

        if (error) throw new Error("Insert gagal: " + error.message);
    }

    // 5. Trigger refresh data pada halaman dashboard
    revalidatePath("/dashboard");
}

/**
 * Fungsi untuk Menghapus Produk beserta filenya di Storage
 */
export async function deleteProduct(id: string) {
    const supabase = await createClient();

    // 1. Dapatkan data produk untuk menghapus filenya di storage nanti
    const { data: product } = await supabase
        .from("products")
        .select("image_url")
        .eq("id", id)
        .single();

    // 2. Hapus data dari tabel 'products'
    const { error: dbError } = await supabase
        .from("products")
        .delete()
        .eq("id", id);

    if (dbError) throw new Error("Gagal menghapus data: " + dbError.message);

    // 3. Hapus file fisik di Supabase Storage jika ada URL-nya
    if (product?.image_url) {
        // Ambil nama file dari URL (bagian terakhir setelah slash)
        const fileName = product.image_url.split("/").pop();
        if (fileName) {
            await supabase.storage.from("products").remove([fileName]);
        }
    }

    // 4. Trigger refresh data pada halaman dashboard
    revalidatePath("/dashboard");
}