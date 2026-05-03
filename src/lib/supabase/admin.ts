import { createClient } from "@supabase/supabase-js";

/**
 * Admin client yang bypass RLS.
 * Hanya dipakai di server-side (Server Actions, Route Handlers).
 * JANGAN dipakai di client component.
 */
export function createAdminClient() {
    return createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!, // bukan anon key
        {
            auth: {
                autoRefreshToken: false,
                persistSession: false,
            },
        }
    );
}