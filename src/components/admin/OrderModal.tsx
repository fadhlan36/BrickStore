"use client";

import { motion } from "framer-motion";
import { X, Package, User, MapPin, CreditCard, Calendar } from "lucide-react";

interface OrderModalProps {
  order: any;
  onClose: () => void;
}

export default function OrderModal({ order, onClose }: OrderModalProps) {
  if (!order) return null;

  const formatIDR = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Overlay */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
      />

      {/* Modal Content */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="relative w-full max-w-2xl bg-white border-4 border-slate-900 shadow-[8px_8px_0_0_#000] rounded-[32px] overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header - Style Lego Yellow/Blue */}
        <div className="bg-[#FFD500] border-b-4 border-slate-900 p-6 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-[1000] uppercase italic tracking-tighter text-slate-900">
              Order Details
            </h2>
            <p className="text-[10px] font-black uppercase text-slate-700 tracking-widest">
              ID: {order.order_id_midtrans || order.id.slice(0, 12)}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 bg-white border-4 border-slate-900 rounded-xl shadow-[4px_4px_0_0_#000] active:shadow-none active:translate-x-1 active:translate-y-1 transition-all"
          >
            <X size={24} strokeWidth={3} />
          </button>
        </div>

        {/* Body - Scrollable */}
        <div className="p-6 md:p-8 overflow-y-auto space-y-8">
          {/* Section: Customer & Status */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="flex items-center gap-2 text-xs font-[1000] uppercase text-slate-400">
                <User size={14} /> Customer Info
              </h3>
              <div className="bg-slate-50 border-2 border-slate-200 p-4 rounded-2xl">
                <p className="font-black text-slate-800 uppercase text-sm">
                  {order.profiles?.full_name || "Guest User"}
                </p>
                <p className="text-xs font-bold text-slate-500">
                  {order.profiles?.email || "No email provided"}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="flex items-center gap-2 text-xs font-[1000] uppercase text-slate-400">
                <CreditCard size={14} /> Payment Status
              </h3>
              <div
                className={`p-4 rounded-2xl border-4 border-slate-900 shadow-[4px_4px_0_0_#000] inline-block w-full
                ${order.payment_status === "paid" ? "bg-green-400" : "bg-yellow-400"}`}
              >
                <p className="font-[1000] uppercase italic text-center">
                  {order.payment_status}
                </p>
              </div>
            </div>
          </div>

          {/* Section: Shipping */}
          <div className="space-y-4">
            <h3 className="flex items-center gap-2 text-xs font-[1000] uppercase text-slate-400">
              <MapPin size={14} /> Shipping Destination
            </h3>
            <div className="bg-[#0055AB] text-white border-4 border-slate-900 p-4 rounded-2xl shadow-[4px_4px_0_0_#000]">
              <p className="text-xs font-black leading-relaxed">
                {order.shipping_address || "No shipping address provided."}
              </p>
            </div>
          </div>

          {/* Section: Order Summary (Simple Placeholder) */}
          <div className="space-y-4">
            <h3 className="flex items-center gap-2 text-xs font-[1000] uppercase text-slate-400">
              <Package size={14} /> Order Summary
            </h3>
            <div className="border-2 border-dashed border-slate-200 p-4 rounded-2xl flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Calendar size={14} className="text-slate-400" />
                <span className="text-xs font-bold text-slate-600">
                  Ordered on {new Date(order.created_at).toLocaleDateString()}
                </span>
              </div>
              <p className="text-xl font-[1000] text-[#D11013]">
                {formatIDR(order.total_amount)}
              </p>
            </div>
          </div>
        </div>

        {/* Footer - Actions */}
        <div className="p-6 border-t-2 border-slate-100 flex gap-4 bg-slate-50/50">
          <button
            className="flex-1 bg-[#0055AB] text-white py-4 rounded-2xl font-[1000] uppercase italic border-4 border-slate-900 shadow-[4px_4px_0_0_#000] active:shadow-none active:translate-y-1 transition-all"
            onClick={() => window.print()}
          >
            Print Invoice
          </button>
          <button
            onClick={onClose}
            className="flex-1 bg-white text-slate-900 py-4 rounded-2xl font-[1000] uppercase italic border-4 border-slate-900 shadow-[4px_4px_0_0_#000] active:shadow-none active:translate-y-1 transition-all"
          >
            Close
          </button>
        </div>
      </motion.div>
    </div>
  );
}
