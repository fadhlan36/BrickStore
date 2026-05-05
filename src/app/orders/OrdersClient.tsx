"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Package,
  Clock,
  CheckCircle2,
  XCircle,
  Truck,
  CreditCard,
  MapPin,
  ShoppingBag,
  ChevronDown,
  ChevronUp,
  AlertCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { processPaidOrder } from "@/app/dashboard/actions";

interface OrderItem {
  id: string;
  product_id: string;
  quantity: number;
  price_at_purchase: number;
  products: {
    name: string;
    image_url: string;
  } | null;
}

interface Order {
  id: string;
  order_id_midtrans: string;
  total_amount: number;
  status: string;
  payment_status: string;
  snap_token: string;
  shipping_address: string;
  created_at: string;
  updated_at: string;
  order_items: OrderItem[];
}

interface StatusConfig {
  label: string;
  icon: any;
  className: string;
}

interface Props {
  orders: Order[];
}

const formatIDR = (amount: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);

const formatDate = (dateStr: string) =>
  new Date(dateStr).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

function StatusBadge({
  status,
  type,
}: {
  status: string;
  type: "order" | "payment";
}) {
  const config: { [key: string]: StatusConfig } = {
    pending: {
      label: "Pending",
      icon: Clock,
      className: "bg-yellow-100 text-yellow-700 border-yellow-200",
    },
    processing: {
      label: "Processing",
      icon: Truck,
      className: "bg-blue-100 text-blue-700 border-blue-200",
    },
    shipped: {
      label: "Shipped",
      icon: Truck,
      className: "bg-indigo-100 text-indigo-700 border-indigo-200",
    },
    delivered: {
      label: "Delivered",
      icon: CheckCircle2,
      className: "bg-green-100 text-green-700 border-green-200",
    },
    cancelled: {
      label: "Cancelled",
      icon: XCircle,
      className: "bg-red-100 text-red-700 border-red-200",
    },
    unpaid: {
      label: "Unpaid",
      icon: AlertCircle,
      className: "bg-orange-100 text-orange-700 border-orange-200",
    },
    paid: {
      label: "Paid",
      icon: CheckCircle2,
      className: "bg-green-100 text-green-700 border-green-200",
    },
    failed: {
      label: "Failed",
      icon: XCircle,
      className: "bg-red-100 text-red-700 border-red-200",
    },
  };

  const cfg: StatusConfig = config[status] || {
    label: status,
    icon: Clock,
    className: "bg-slate-100 text-slate-600 border-slate-200",
  };
  const Icon = cfg.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase border ${cfg.className}`}
    >
      <Icon size={11} strokeWidth={3} />
      {cfg.label}
    </span>
  );
}

function OrderCard({ order }: { order: Order }) {
  const [expanded, setExpanded] = useState(false);
  const [paying, setPaying] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const isPaid = order.payment_status === "paid";
  const isPending = order.payment_status === "unpaid";

  const handlePayNow = async () => {
    setPaying(true);
    try {
      (window as any).snap.pay(order.snap_token, {
        onSuccess: async (_snapResult: any) => {
          try {
            const {
              data: { session },
            } = await supabase.auth.getSession();

            await processPaidOrder({
              orderUuid: order.id,
              items: order.order_items.map((item) => ({
                id: item.id,
                product_id: item.product_id,
                quantity: item.quantity,
                price: item.price_at_purchase,
              })),
            });

            if (session) {
              await fetch("/api/send-email", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${session.access_token}`,
                },
                body: JSON.stringify({
                  orderUuid: order.id,
                  items: order.order_items.map((item) => ({
                    name: item.products?.name || "Produk",
                    quantity: item.quantity,
                    price: item.price_at_purchase,
                  })),
                }),
              });
            }

            alert("✅ Pembayaran berhasil!");
            router.refresh();
          } catch (err: any) {
            alert(
              "Pembayaran berhasil, tapi ada kendala teknis. Hubungi admin.",
            );
          }
        },
        onPending: () => {
          alert("Selesaikan pembayaran sesuai instruksi.");
          router.refresh();
        },
        onError: (err: any) => {
          alert("❌ Pembayaran gagal! Silakan coba lagi.");
        },
        onClose: () => {},
      });
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="bg-white rounded-[28px] border-b-8 border-slate-200 overflow-hidden">
      {/* ORDER HEADER */}
      <div className="p-5 md:p-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          {/* LEFT INFO */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-[1000] text-xs uppercase tracking-tight text-slate-800 font-mono">
                {order.order_id_midtrans}
              </span>
              <StatusBadge status={order.status} type="order" />
              <StatusBadge status={order.payment_status} type="payment" />
            </div>

            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400">
              <Clock size={11} strokeWidth={3} />
              {formatDate(order.created_at)}
            </div>

            <div className="flex items-start gap-1.5 text-[11px] font-bold text-slate-500 max-w-xs">
              <MapPin
                size={11}
                strokeWidth={3}
                className="mt-0.5 shrink-0 text-slate-400"
              />
              {order.shipping_address}
            </div>
          </div>

          {/* RIGHT — TOTAL + ACTIONS */}
          <div className="flex flex-col items-start md:items-end gap-3 shrink-0">
            <div className="text-right">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Total
              </p>
              <p className="text-xl font-[1000] italic text-[#D11013]">
                {formatIDR(order.total_amount)}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {isPending && (
                <button
                  onClick={handlePayNow}
                  disabled={paying}
                  className="flex items-center gap-2 bg-[#D11013] text-white px-4 py-2.5 rounded-xl font-[1000] uppercase italic text-[10px] shadow-[0_4px_0_0_#A80D0F] active:shadow-none active:translate-y-1 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  <CreditCard size={13} strokeWidth={3} />
                  {paying ? "Processing..." : "Pay Now"}
                </button>
              )}

              <button
                onClick={() => setExpanded(!expanded)}
                className="flex items-center gap-1.5 text-[10px] font-black uppercase bg-slate-100 hover:bg-slate-200 px-4 py-2.5 rounded-xl transition-all text-slate-600"
              >
                {order.order_items?.length || 0} Items
                {expanded ? (
                  <ChevronUp size={13} strokeWidth={3} />
                ) : (
                  <ChevronDown size={13} strokeWidth={3} />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ORDER ITEMS — expandable */}
      {expanded && (
        <div className="border-t-2 border-dashed border-slate-100 divide-y divide-slate-50">
          {order.order_items?.length > 0 ? (
            order.order_items.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-4 px-5 md:px-6 py-4"
              >
                <div className="w-12 h-12 bg-slate-100 rounded-xl p-1.5 shrink-0">
                  {item.products?.image_url ? (
                    <img
                      src={item.products.image_url}
                      alt={item.products?.name}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package size={16} className="text-slate-300" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-black uppercase tracking-tight text-slate-800 truncate">
                    {item.products?.name || "Produk tidak ditemukan"}
                  </p>
                  <p className="text-[10px] font-bold text-slate-400 mt-0.5">
                    Qty: {item.quantity} × {formatIDR(item.price_at_purchase)}
                  </p>
                </div>
                <p className="text-xs font-black text-slate-700 shrink-0">
                  {formatIDR(item.price_at_purchase * item.quantity)}
                </p>
              </div>
            ))
          ) : (
            <div className="px-6 py-4 text-center text-[11px] font-bold text-slate-400">
              Detail item tidak tersedia
            </div>
          )}
        </div>
      )}

      {/* STATUS TRACKER */}
      <div className="border-t-2 border-slate-50 px-5 md:px-6 py-4">
        <div className="flex items-center gap-0">
          {[
            { key: "unpaid", label: "Ordered", icon: ShoppingBag },
            { key: "paid", label: "Paid", icon: CreditCard },
            { key: "processing", label: "Processing", icon: Package },
            { key: "shipped", label: "Shipped", icon: Truck },
            { key: "delivered", label: "Delivered", icon: CheckCircle2 },
          ].map((step, i, arr) => {
            const orderSteps = [
              "pending",
              "processing",
              "shipped",
              "delivered",
            ];
            const paymentDone = order.payment_status === "paid";
            const orderStepIdx = orderSteps.indexOf(order.status);

            let isActive = false;
            if (step.key === "unpaid") isActive = true;
            if (step.key === "paid") isActive = paymentDone;
            if (step.key === "processing")
              isActive = paymentDone && orderStepIdx >= 1;
            if (step.key === "shipped")
              isActive = paymentDone && orderStepIdx >= 2;
            if (step.key === "delivered")
              isActive = paymentDone && orderStepIdx >= 3;

            const isCurrent =
              (!paymentDone && step.key === "unpaid") ||
              (paymentDone &&
                order.status === "processing" &&
                step.key === "processing") ||
              (paymentDone &&
                order.status === "shipped" &&
                step.key === "shipped") ||
              (paymentDone &&
                order.status === "delivered" &&
                step.key === "delivered");

            const Icon = step.icon;

            return (
              <div key={step.key} className="flex items-center flex-1">
                <div className="flex flex-col items-center gap-1">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all ${
                      isActive
                        ? isCurrent
                          ? "bg-[#D11013] border-[#D11013] shadow-[0_0_0_3px_rgba(209,16,19,0.15)]"
                          : "bg-green-500 border-green-500"
                        : "bg-slate-100 border-slate-200"
                    }`}
                  >
                    <Icon
                      size={13}
                      strokeWidth={3}
                      className={isActive ? "text-white" : "text-slate-300"}
                    />
                  </div>
                  <span
                    className={`text-[8px] font-black uppercase tracking-wide whitespace-nowrap ${
                      isActive
                        ? isCurrent
                          ? "text-[#D11013]"
                          : "text-green-600"
                        : "text-slate-300"
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
                {i < arr.length - 1 && (
                  <div
                    className={`flex-1 h-0.5 mx-1 mb-4 rounded-full transition-all ${
                      isActive && !isCurrent ? "bg-green-400" : "bg-slate-100"
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function OrdersClient({ orders: initialOrders }: Props) {
  const [orders, setOrders] = useState<Order[]>(initialOrders);

  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel("realtime-orders-user")
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "orders" },
        (payload) => {
          setOrders((prev) =>
            prev.map((o) =>
              o.id === payload.new.id
                ? {
                    ...o,
                    status: payload.new.status,
                    payment_status: payload.new.payment_status,
                    updated_at: payload.new.updated_at,
                  }
                : o,
            ),
          );
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#F2F4F7] font-sans">
      {/* HEADER */}
      <div className="bg-white border-b-4 border-[#E5E7EB] px-6 md:px-12 py-6 sticky top-0 z-50">
        <div className="max-w-3xl mx-auto flex items-center gap-4">
          <Link
            href="/dashboard"
            className="w-10 h-10 bg-slate-100 hover:bg-slate-200 rounded-xl flex items-center justify-center transition-all shrink-0"
          >
            <ArrowLeft size={18} strokeWidth={3} />
          </Link>
          <div className="w-10 h-10 bg-[#0055AB] rounded-lg shadow-[3px_3px_0_0_#003366] shrink-0" />
          <div>
            <h1 className="text-2xl font-[1000] uppercase italic tracking-tighter text-slate-900 leading-none">
              MY ORDERS
            </h1>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
              {orders.length} order{orders.length !== 1 ? "s" : ""} total
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 md:px-6 py-8 space-y-4">
        {orders.length === 0 ? (
          <div className="bg-white rounded-[28px] border-b-8 border-slate-200 p-16 text-center">
            <ShoppingBag
              size={48}
              className="text-slate-200 mx-auto mb-4"
              strokeWidth={1.5}
            />
            <p className="text-xs font-black text-slate-300 uppercase tracking-widest">
              No orders yet
            </p>
            <Link
              href="/dashboard"
              className="mt-6 inline-flex items-center gap-2 bg-[#D11013] text-white px-6 py-3 rounded-xl font-[1000] uppercase italic text-xs shadow-[0_4px_0_0_#A80D0F] active:shadow-none active:translate-y-1 transition-all"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          orders.map((order) => <OrderCard key={order.id} order={order} />)
        )}
      </div>
    </div>
  );
}
