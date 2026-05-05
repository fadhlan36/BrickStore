import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import OrdersClient from "./OrdersClient";

export default async function OrdersPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: orders } = await supabase
    .from("orders")
    .select(
      "*, order_items(id, product_id, quantity, price_at_purchase, products(name, image_url))",
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return <OrdersClient orders={orders || []} />;
}
