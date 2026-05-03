import { createClient } from "@/lib/supabase/server"; // Path sudah diperbaiki ke /lib
import { notFound } from "next/navigation";
import ProductDetailClient from "./ProductDetailClient";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductDetailPage({ params }: PageProps) {
  // Tunggu (await) params sebelum mengakses propertinya
  const { id } = await params;

  const supabase = await createClient();

  // Ambil data produk berdasarkan ID dari URL
  const { data: product, error } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .single();

  // Jika error atau produk tidak ada, tampilkan halaman 404
  if (error || !product) {
    return notFound();
  }

  return (
    <div className="min-h-screen bg-[#F2F4F7]">
      {/* Kirim data ke client component */}
      <ProductDetailClient initialProduct={product} />
    </div>
  );
}
