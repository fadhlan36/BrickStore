import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import DashboardClient from "./DashboardClient";
import AdminDashboardClient from "./AdminDashboard.Client";

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Ambil profile untuk cek role
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  // Jika Admin, ambil data tambahan (orders, all products)
  if (profile?.role === "admin") {
    const [{ data: products, error: pErr }, { data: orders, error: oErr }] =
      await Promise.all([
        supabase
          .from("products")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("orders")
          .select("*, profiles(full_name, email)") // ✅ tambah email
          .order("created_at", { ascending: false }),
      ]);

    // ✅ Log untuk debug
    if (pErr) console.error("Products error:", pErr.message);
    if (oErr) console.error("Orders error:", oErr.message);

    return (
      <AdminDashboardClient
        userEmail={user.email}
        initialProducts={products || []}
        initialOrders={orders || []}
      />
    );
  }

  // Jika Customer biasa
  const { data: products } = await supabase
    .from("products")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  return (
    <DashboardClient
      initialProducts={products || []}
      userEmail={user.email}
      userId={user.id} // Ditambahkan untuk sinkronisasi store
    />
  );
}
