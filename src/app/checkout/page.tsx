"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/store/UseCartStore";
import { createClient } from "@/lib/supabase/client";
import { processPaidOrder } from "@/app/dashboard/actions";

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
        // Hanya di sini stock dikurangi & order diupdate ke paid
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
            clearCart();
            alert("✅ Pembayaran berhasil! Pesanan sedang diproses.");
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

        // User pilih metode yang butuh waktu (transfer bank dll)
        // Stock belum dikurangi — tunggu sampai benar-benar dibayar
        onPending: (_snapResult: any) => {
          alert("Selesaikan pembayaran sesuai instruksi yang diberikan.");
          clearCart();
          router.push("/dashboard");
        },

        onError: (err: any) => {
          console.error("Payment Error:", err);
          alert("❌ Pembayaran gagal! Silakan coba lagi.");
        },

        // User tutup popup tanpa bayar — order tetap pending, stock aman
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
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Checkout</h1>

        <div className="grid md:grid-cols-2 gap-8">
          {/* FORM PENGIRIMAN */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="font-bold text-lg mb-4">Informasi Pengiriman</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Alamat Jalan
                </label>
                <input
                  placeholder="Contoh: Jl. Lego Raya No. 12"
                  className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-red-500 outline-none transition-all"
                  onChange={(e) =>
                    setAddress({ ...address, street: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Kota
                </label>
                <input
                  placeholder="Contoh: Jakarta Selatan"
                  className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-red-500 outline-none transition-all"
                  onChange={(e) =>
                    setAddress({ ...address, city: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Kode Pos
                </label>
                <input
                  placeholder="Contoh: 12345"
                  className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-red-500 outline-none transition-all"
                  onChange={(e) =>
                    setAddress({ ...address, postalCode: e.target.value })
                  }
                />
              </div>
            </div>
          </div>

          {/* RINGKASAN PESANAN */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-fit">
            <h2 className="font-bold text-lg mb-4">Ringkasan Pesanan</h2>
            <div className="divide-y divide-gray-100">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between py-3">
                  <div className="flex flex-col">
                    <span className="font-medium text-gray-800">
                      {item.name}
                    </span>
                    <span className="text-sm text-gray-500">
                      Jumlah: {item.quantity}
                    </span>
                  </div>
                  <span className="font-semibold">
                    Rp {(item.price * item.quantity).toLocaleString("id-ID")}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-gray-200">
              <div className="flex justify-between items-center mb-6">
                <span className="text-gray-600">Total Pembayaran</span>
                <span className="text-2xl font-bold text-red-600">
                  Rp {totalPrice.toLocaleString("id-ID")}
                </span>
              </div>
              <button
                onClick={handlePayment}
                disabled={loading}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 rounded-xl shadow-md disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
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
                    Memproses...
                  </span>
                ) : (
                  "Bayar Sekarang"
                )}
              </button>
              <p className="mt-4 text-xs text-center text-gray-400">
                Pembayaran aman didukung oleh Midtrans
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
