import { createBrowserClient } from '@supabase/ssr'

export const createClient = () => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!url || !anonKey) {
        throw new Error("Gagal memuat Supabase URL atau Anon Key. Cek file .env.local kamu!");
    }

    return createBrowserClient(url, anonKey);
}