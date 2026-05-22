"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/store/UseCartStore";
import { createClient } from "@/lib/supabase/client";
import { processPaidOrder } from "@/app/dashboard/actions";
import {
  MapPin,
  ShoppingBag,
  CreditCard,
  ChevronRight,
  Package,
  Shield,
  Truck,
  Tag,
} from "lucide-react";

export default function CheckoutPage() {
  const router = useRouter();
  const supabase = createClient();

  const items = useCartStore((state) => state.items);
  const totalPrice = useCartStore((state) => state.totalPrice());
  const clearCart = useCartStore((state) => state.clearCart);

  const [address, setAddress] = useState({
    street: "",
    city: "",
    postalCode: "",
  });
  const [loading, setLoading] = useState(false);

  const formatIDR = (amount: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);

  const handlePayment = async () => {
    if (!address.street || !address.city) {
      alert("Mohon isi alamat pengiriman dengan lengkap");
      return;
    }
    if (items.length === 0) {
      alert("Keranjang belanja Anda masih kosong");
      return;
    }

    setLoading(true);

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) throw new Error("Sesi berakhir, silakan login kembali");

      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          items,
          totalAmount: totalPrice,
          shippingAddress: `${address.street}, ${address.city}, ${address.postalCode}`,
        }),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Gagal checkout");
      if (!result.token) throw new Error("Token pembayaran tidak ditemukan");

      (window as any).snap.pay(result.token, {
        onSuccess: async (_snapResult: any) => {
          try {
            await processPaidOrder({
              orderUuid: result.orderUuid,
              items: items.map((item) => ({
                id: item.id,
                product_id: item.product_id || item.id,
                quantity: item.quantity,
                price: item.price,
              })),
            });

            const {
              data: { session: freshSession },
            } = await supabase.auth.getSession();
            if (freshSession) {
              await fetch("/api/send-email", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${freshSession.access_token}`,
                },
                body: JSON.stringify({
                  orderUuid: result.orderUuid,
                  items: items.map((item) => ({
                    name: item.name,
                    quantity: item.quantity,
                    price: item.price,
                  })),
                }),
              });
            }

            clearCart();
            alert("✅ Pembayaran berhasil! Email konfirmasi telah dikirim.");
            router.push("/dashboard");
          } catch (err: any) {
            console.error("Gagal proses order:", err.message);
            alert(
              "Pembayaran berhasil, tapi ada kendala teknis. Hubungi admin dengan kode: " +
                result.orderId,
            );
            router.push("/dashboard");
          }
        },

        onPending: (_snapResult: any) => {
          alert("Selesaikan pembayaran sesuai instruksi yang diberikan.");
          clearCart();
          router.push("/dashboard");
        },

        onError: (err: any) => {
          console.error("Payment Error:", err);
          alert("❌ Pembayaran gagal! Silakan coba lagi.");
        },

        onClose: () => {
          console.log("Snap ditutup tanpa pembayaran.");
        },
      });
    } catch (error: any) {
      console.error("Checkout Error:", error);
      alert(error.message || "Terjadi kesalahan pada sistem");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F2F4F7] font-sans">
      {/* TOP BANNER */}
      <div className="bg-[#D11013] px-6 py-3 flex items-center justify-center gap-8">
        <div className="flex items-center gap-2 text-white">
          <Shield size={14} strokeWidth={3} />
          <span className="text-[10px] font-black uppercase tracking-widest">
            Secure Payment
          </span>
        </div>
        <div className="w-1 h-1 rounded-full bg-white/40" />
        <div className="flex items-center gap-2 text-white">
          <Truck size={14} strokeWidth={3} />
          <span className="text-[10px] font-black uppercase tracking-widest">
            Free Shipping
          </span>
        </div>
        <div className="w-1 h-1 rounded-full bg-white/40" />
        <div className="flex items-center gap-2 text-white">
          <Package size={14} strokeWidth={3} />
          <span className="text-[10px] font-black uppercase tracking-widest">
            Original Sets
          </span>
        </div>
      </div>

      {/* HEADER */}
      <div className="bg-white border-b-4 border-[#E5E7EB] px-6 md:px-12 py-6">
        <div className="max-w-5xl mx-auto flex items-center gap-4">
          <div className="w-10 h-10 bg-[#D11013] rounded-lg shadow-[3px_3px_0_0_#A80D0F] shrink-0" />
          <div>
            <h1 className="text-2xl font-[1000] uppercase italic tracking-tighter text-slate-900 leading-none">
              CHECKOUT
            </h1>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
              Complete Your Build Order
            </p>
          </div>
          {/* BREADCRUMB */}
          <div className="ml-auto hidden md:flex items-center gap-2 text-[10px] font-black uppercase text-slate-400">
            <span>Cart</span>
            <ChevronRight size={12} />
            <span className="text-[#D11013]">Checkout</span>
            <ChevronRight size={12} />
            <span>Confirmation</span>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 md:px-6 py-10">
        <div className="grid md:grid-cols-[1fr_400px] gap-6">
          {/* LEFT — SHIPPING FORM */}
          <div className="space-y-6">
            {/* SECTION LABEL */}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-[#FFD500] rounded-lg shadow-[3px_3px_0_0_#CCAA00] flex items-center justify-center shrink-0">
                <MapPin size={16} strokeWidth={3} className="text-black" />
              </div>
              <div>
                <h2 className="text-sm font-[1000] uppercase italic tracking-tighter text-slate-900">
                  Shipping Address
                </h2>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  Where should we send your bricks?
                </p>
              </div>
            </div>

            <div className="bg-white rounded-[28px] border-b-8 border-slate-200 p-6 md:p-8 space-y-5">
              {/* Street */}
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">
                  Street Address
                </label>
                <div className="relative">
                  <input
                    placeholder="Jl. Lego Raya No. 12, RT 01/RW 02"
                    className="w-full bg-slate-50 border-2 border-slate-200 rounded-2xl px-4 py-3.5 text-sm font-bold text-slate-800 placeholder:text-slate-300 focus:outline-none focus:border-[#D11013] focus:bg-white transition-all"
                    onChange={(e) =>
                      setAddress({ ...address, street: e.target.value })
                    }
                  />
                </div>
              </div>

              {/* City + Postal Code */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">
                    City
                  </label>
                  <input
                    placeholder="Jakarta Selatan"
                    className="w-full bg-slate-50 border-2 border-slate-200 rounded-2xl px-4 py-3.5 text-sm font-bold text-slate-800 placeholder:text-slate-300 focus:outline-none focus:border-[#D11013] focus:bg-white transition-all"
                    onChange={(e) =>
                      setAddress({ ...address, city: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">
                    Postal Code
                  </label>
                  <input
                    placeholder="12345"
                    className="w-full bg-slate-50 border-2 border-slate-200 rounded-2xl px-4 py-3.5 text-sm font-bold text-slate-800 placeholder:text-slate-300 focus:outline-none focus:border-[#D11013] focus:bg-white transition-all"
                    onChange={(e) =>
                      setAddress({ ...address, postalCode: e.target.value })
                    }
                  />
                </div>
              </div>

              {/* Delivery note */}
              <div className="flex items-start gap-3 bg-blue-50 rounded-2xl px-4 py-3">
                <Truck
                  size={16}
                  className="text-[#0055AB] mt-0.5 shrink-0"
                  strokeWidth={3}
                />
                <p className="text-[11px] font-bold text-[#0055AB] leading-relaxed">
                  Estimasi pengiriman 2–5 hari kerja setelah pembayaran
                  dikonfirmasi.
                </p>
              </div>
            </div>

            {/* PAYMENT BADGE */}
            <div className="bg-white rounded-[28px] border-b-8 border-slate-200 p-6 flex items-center gap-4">
              <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center shrink-0">
                <CreditCard
                  size={20}
                  className="text-slate-500"
                  strokeWidth={2.5}
                />
              </div>
              <div>
                <p className="text-xs font-black uppercase tracking-tight text-slate-700">
                  Secure Payment via Midtrans
                </p>
                <p className="text-[10px] font-bold text-slate-400 mt-0.5">
                  QRIS · Transfer Bank · Kartu Kredit · GoPay · OVO
                </p>
              </div>
              <div className="ml-auto">
                <Shield size={18} className="text-green-500" strokeWidth={3} />
              </div>
            </div>
          </div>

          {/* RIGHT — ORDER SUMMARY */}
          <div className="space-y-4">
            {/* SECTION LABEL */}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-[#0055AB] rounded-lg shadow-[3px_3px_0_0_#003366] flex items-center justify-center shrink-0">
                <ShoppingBag size={16} strokeWidth={3} className="text-white" />
              </div>
              <div>
                <h2 className="text-sm font-[1000] uppercase italic tracking-tighter text-slate-900">
                  Order Summary
                </h2>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  {items.length} item{items.length !== 1 ? "s" : ""} in your bag
                </p>
              </div>
            </div>

            <div className="bg-white rounded-[28px] border-b-8 border-slate-200 overflow-hidden">
              {/* ITEMS */}
              <div className="divide-y divide-slate-50 max-h-[320px] overflow-y-auto">
                {items.length === 0 ? (
                  <div className="px-6 py-10 text-center">
                    <Package
                      size={32}
                      className="text-slate-200 mx-auto mb-3"
                      strokeWidth={1.5}
                    />
                    <p className="text-xs font-black text-slate-300 uppercase tracking-widest">
                      Cart is empty
                    </p>
                  </div>
                ) : (
                  items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 px-6 py-4"
                    >
                      {/* IMAGE */}
                      <div className="w-12 h-12 bg-slate-100 rounded-xl p-1.5 shrink-0">
                        {item.image_url ? (
                          <img
                            src={item.image_url}
                            alt={item.name}
                            className="w-full h-full object-contain"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Package size={16} className="text-slate-300" />
                          </div>
                        )}
                      </div>
                      {/* INFO */}
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-black uppercase tracking-tight text-slate-800 truncate">
                          {item.name}
                        </p>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full text-[9px] font-black uppercase">
                            Qty: {item.quantity}
                          </span>
                        </div>
                      </div>
                      {/* PRICE */}
                      <p className="text-xs font-black text-slate-700 shrink-0">
                        {formatIDR(item.price * item.quantity)}
                      </p>
                    </div>
                  ))
                )}
              </div>

              {/* TOTALS */}
              <div className="border-t-2 border-dashed border-slate-100 px-6 py-5 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">
                    Subtotal
                  </span>
                  <span className="text-sm font-bold text-slate-700">
                    {formatIDR(totalPrice)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                    <Truck size={11} strokeWidth={3} /> Shipping
                  </span>
                  <span className="text-sm font-black text-green-500">
                    FREE
                  </span>
                </div>

                {/* DIVIDER */}
                <div className="border-t-2 border-slate-100 pt-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] font-black text-slate-900 uppercase tracking-widest">
                      Total
                    </span>
                    <span className="text-2xl font-[1000] text-[#D11013] italic">
                      {formatIDR(totalPrice)}
                    </span>
                  </div>
                </div>
              </div>

              {/* CTA BUTTON */}
              <div className="px-6 pb-6">
                <button
                  onClick={handlePayment}
                  disabled={loading || items.length === 0}
                  className="w-full bg-[#D11013] text-white py-4 rounded-2xl font-[1000] uppercase italic tracking-tight shadow-[0_6px_0_0_#A80D0F] active:shadow-none active:translate-y-1.5 disabled:bg-slate-300 disabled:shadow-none disabled:cursor-not-allowed transition-all flex items-center justify-center gap-3 text-sm"
                >
                  {loading ? (
                    <>
                      <svg
                        className="animate-spin h-5 w-5 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        />
                      </svg>
                      Processing...
                    </>
                  ) : (
                    <>
                      <CreditCard size={18} strokeWidth={3} />
                      Pay Now · {formatIDR(totalPrice)}
                    </>
                  )}
                </button>

                <p className="mt-3 text-[10px] text-center text-slate-400 font-bold uppercase tracking-widest flex items-center justify-center gap-1.5">
                  <Shield size={10} strokeWidth={3} />
                  Secured by Midtrans
                </p>
              </div>
            </div>

            {/* PROMO HINT */}
            <div className="bg-[#FFD500] rounded-[20px] border-b-4 border-[#CCAA00] px-5 py-4 flex items-center gap-3">
              <Tag size={18} strokeWidth={3} className="text-black shrink-0" />
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-black">
                  Official LEGO® Reseller
                </p>
                <p className="text-[10px] font-bold text-black/60 mt-0.5">
                  100% authentic sets · Sealed box guaranteed
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
