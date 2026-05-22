"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  X,
  Package,
  Truck,
  CheckCircle2,
  XCircle,
  Clock,
  MapPin,
  User,
  CreditCard,
  Save,
  Loader2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface OrderModalProps {
  order: any;
  onClose: () => void;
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

const ORDER_STATUSES = [
  {
    value: "pending",
    label: "Pending",
    icon: Clock,
    color: "bg-yellow-400 border-yellow-600 text-yellow-900",
  },
  {
    value: "processing",
    label: "Processing",
    icon: Package,
    color: "bg-blue-400 border-blue-600 text-blue-900",
  },
  {
    value: "shipped",
    label: "Shipped",
    icon: Truck,
    color: "bg-indigo-400 border-indigo-600 text-indigo-900",
  },
  {
    value: "delivered",
    label: "Delivered",
    icon: CheckCircle2,
    color: "bg-green-400 border-green-600 text-green-900",
  },
  {
    value: "cancelled",
    label: "Cancelled",
    icon: XCircle,
    color: "bg-red-400 border-red-600 text-red-900",
  },
];

const PAYMENT_STATUSES = [
  {
    value: "unpaid",
    label: "Unpaid",
    color: "bg-orange-400 border-orange-600 text-orange-900",
  },
  {
    value: "paid",
    label: "Paid",
    color: "bg-green-400 border-green-600 text-green-900",
  },
  {
    value: "failed",
    label: "Failed",
    color: "bg-red-400 border-red-600 text-red-900",
  },
];

export default function OrderModal({ order, onClose }: OrderModalProps) {
  const [orderStatus, setOrderStatus] = useState(order.status);
  const [paymentStatus, setPaymentStatus] = useState(order.payment_status);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const supabase = createClient();

  const hasChanges =
    orderStatus !== order.status || paymentStatus !== order.payment_status;

  const handleSave = async () => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from("orders")
        .update({
          status: orderStatus,
          payment_status: paymentStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("id", order.id);

      if (error) throw error;

      setSaved(true);
      setTimeout(() => {
        setSaved(false);
        onClose();
      }, 800);
    } catch (err: any) {
      alert("Gagal update order: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  if (!order) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      {/* OVERLAY */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
      />

      {/* MODAL */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="relative w-full max-w-lg bg-white border-4 border-slate-900 shadow-[8px_8px_0_0_#000] rounded-[32px] overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* HEADER */}
        <div className="bg-[#FFD500] border-b-4 border-slate-900 p-6 flex justify-between items-center shrink-0">
          <div>
            <h2 className="text-2xl font-[1000] uppercase italic tracking-tighter text-slate-900">
              Order Detail
            </h2>
            <p className="text-[10px] font-black uppercase text-slate-700 tracking-widest font-mono mt-0.5">
              {order.order_id_midtrans}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 bg-white border-4 border-slate-900 rounded-xl shadow-[4px_4px_0_0_#000] active:shadow-none active:translate-x-1 active:translate-y-1 transition-all"
          >
            <X size={24} strokeWidth={3} />
          </button>
        </div>

        {/* BODY */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* CUSTOMER */}
          <div className="bg-slate-50 border-2 border-slate-200 rounded-2xl p-4 flex items-center gap-3">
            <div className="w-10 h-10 bg-[#0055AB] rounded-xl flex items-center justify-center shrink-0 border-2 border-slate-900">
              <User size={18} strokeWidth={3} className="text-white" />
            </div>
            <div>
              <p className="text-sm font-black text-slate-800 uppercase tracking-tight">
                {order.profiles?.full_name || "Unknown User"}
              </p>
              <p className="text-[11px] font-bold text-slate-400">
                {order.profiles?.email || "No Email"}
              </p>
            </div>
            <div className="ml-auto text-right">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Total
              </p>
              <p className="text-base font-[1000] italic text-[#D11013]">
                {formatIDR(order.total_amount)}
              </p>
            </div>
          </div>

          {/* SHIPPING ADDRESS */}
          <div className="bg-[#0055AB] border-4 border-slate-900 rounded-2xl p-4 shadow-[4px_4px_0_0_#000]">
            <div className="flex items-start gap-2">
              <MapPin
                size={14}
                strokeWidth={3}
                className="text-white/70 mt-0.5 shrink-0"
              />
              <div>
                <p className="text-[10px] font-black text-white/70 uppercase tracking-widest mb-1">
                  Shipping Address
                </p>
                <p className="text-xs font-bold text-white leading-relaxed">
                  {order.shipping_address}
                </p>
              </div>
            </div>
          </div>

          {/* DATE */}
          <div className="flex items-center gap-2 text-[11px] font-bold text-slate-400 px-1">
            <Clock size={11} strokeWidth={3} />
            {formatDate(order.created_at)}
          </div>

          {/* ── ORDER STATUS ── */}
          <div className="space-y-3">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">
              Order Status
            </p>
            <div className="flex flex-wrap gap-2">
              {ORDER_STATUSES.map((s) => {
                const Icon = s.icon;
                const isSelected = orderStatus === s.value;
                return (
                  <button
                    key={s.value}
                    onClick={() => setOrderStatus(s.value)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-[10px] font-black uppercase border-2 transition-all ${
                      isSelected
                        ? `${s.color} border-slate-900 shadow-[3px_3px_0_0_#000] scale-105`
                        : "bg-slate-50 text-slate-300 border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <Icon size={12} strokeWidth={3} />
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── PAYMENT STATUS ── */}
          <div className="space-y-3">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">
              Payment Status
            </p>
            <div className="flex flex-wrap gap-2">
              {PAYMENT_STATUSES.map((s) => {
                const isSelected = paymentStatus === s.value;
                return (
                  <button
                    key={s.value}
                    onClick={() => setPaymentStatus(s.value)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-[10px] font-black uppercase border-2 transition-all ${
                      isSelected
                        ? `${s.color} border-slate-900 shadow-[3px_3px_0_0_#000] scale-105`
                        : "bg-slate-50 text-slate-300 border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <CreditCard size={12} strokeWidth={3} />
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="p-6 border-t-4 border-slate-100 flex gap-3 bg-slate-50 shrink-0">
          <button
            onClick={handleSave}
            disabled={saving || !hasChanges || saved}
            className={`flex-1 py-4 rounded-2xl font-[1000] uppercase italic text-sm border-4 flex items-center justify-center gap-2 transition-all ${
              saved
                ? "bg-green-400 text-green-900 border-green-600 shadow-[4px_4px_0_0_#16a34a]"
                : hasChanges
                  ? "bg-[#D11013] text-white border-slate-900 shadow-[4px_4px_0_0_#000] active:shadow-none active:translate-y-1"
                  : "bg-slate-100 text-slate-300 border-slate-200 cursor-not-allowed"
            }`}
          >
            {saving ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Saving...
              </>
            ) : saved ? (
              <>
                <CheckCircle2 size={16} strokeWidth={3} /> Saved!
              </>
            ) : (
              <>
                <Save size={16} strokeWidth={3} /> Save Changes
              </>
            )}
          </button>
          <button
            onClick={onClose}
            className="flex-1 bg-white text-slate-900 py-4 rounded-2xl font-[1000] uppercase italic text-sm border-4 border-slate-900 shadow-[4px_4px_0_0_#000] active:shadow-none active:translate-y-1 transition-all"
          >
            Close
          </button>
        </div>
      </motion.div>
    </div>
  );
}
