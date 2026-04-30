import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Pakai Service Role Key supaya punya izin "nulis" ke database
const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET() {
    try {
        const API_KEY = process.env.REBRICKABLE_API_KEY;

        // Ambil 20 set Lego terbaru (Universal)
        const response = await fetch(
            `https://rebrickable.com/api/v3/lego/sets/?page_size=20&ordering=-year&key=${API_KEY}`
        );
        const data = await response.json();

        if (!data.results) {
            return NextResponse.json({ error: "Gagal ambil data Rebrickable" }, { status: 400 });
        }

        const products = data.results.map((set: any) => ({
            set_num: set.set_num,
            name: set.name,
            image_url: set.set_img_url,
            // Harga acak antara 300rb - 5jt Rupiah
            price: Math.floor(Math.random() * (5000000 - 300000 + 1)) + 300000,
            stock: 15,
            category: 'Lego Collection'
        }));

        // Simpan ke tabel 'products'
        const { error } = await supabase
            .from('products')
            .upsert(products, { onConflict: 'set_num' });

        if (error) throw error;

        return NextResponse.json({ message: "Berhasil! Database Lego sekarang sudah terisi." });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}