"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  ShoppingCart,
  Package,
  ShieldCheck,
  ArrowLeft,
  Star,
  Truck,
  RotateCcw,
  Plus,
  Minus,
} from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";

export default function ProductDetailClient({
  initialProduct,
}: {
  initialProduct: any;
}) {
  const [product, setProduct] = useState(initialProduct);
  const [quantity, setQuantity] = useState(1);
  const supabase = createClient();

  useEffect(() => {
    const channel = supabase
      .channel(`product-realtime-${product.id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "products",
          filter: `id=eq.${product.id}`,
        },
        (payload) => {
          setProduct(payload.new);
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [product.id, supabase]);

  const formatIDR = (price: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price);

  const incrementQty = () => {
    if (quantity < product.stock) setQuantity((prev) => prev + 1);
  };

  const decrementQty = () => {
    if (quantity > 1) setQuantity((prev) => prev - 1);
  };

  return (
    <div className="min-h-screen bg-[#F2F4F7] pb-20">
      {/* HEADER NAV */}
      <div className="max-w-7xl mx-auto p-4 md:p-8">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-slate-400 hover:text-[#D11013] font-black uppercase text-[10px] tracking-widest transition-colors mb-6 group"
        >
          <ArrowLeft
            size={16}
            className="group-hover:-translate-x-1 transition-transform"
          />
          Back to Collection
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16">
          {/* KIRI: VISUAL PRODUK */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-7"
          >
            <div className="bg-white rounded-[40px] p-8 md:p-16 border-b-[12px] border-slate-200 flex items-center justify-center relative overflow-hidden group">
              {/* Background Decoration */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50 rounded-full -mr-20 -mt-20 blur-3xl group-hover:bg-blue-50 transition-colors" />

              <img
                src={product.image_url}
                alt={product.name}
                className="max-h-[300px] md:max-h-[500px] object-contain drop-shadow-[0_35px_35px_rgba(0,0,0,0.15)] group-hover:scale-105 transition-transform duration-500 z-10"
              />

              {/* Badge Original */}
              <div className="absolute top-6 left-6 bg-[#0055AB] text-white px-4 py-2 rounded-2xl shadow-[4px_4px_0_0_#003366] flex items-center gap-2 z-20">
                <Star size={14} className="fill-yellow-400 text-yellow-400" />
                <span className="text-[10px] font-[1000] uppercase italic">
                  Collector's Choice
                </span>
              </div>
            </div>

            {/* Micro Features */}
            <div className="grid grid-cols-3 gap-4 mt-8">
              {[
                {
                  icon: <Truck size={20} />,
                  text: "Free Shipping",
                  sub: "Over Rp 2jt",
                },
                {
                  icon: <RotateCcw size={20} />,
                  text: "30 Days Return",
                  sub: "Easy Policy",
                },
                {
                  icon: <ShieldCheck size={20} />,
                  text: "Official Set",
                  sub: "100% Authentic",
                },
              ].map((item, i) => (
                <div
                  key={i}
                  className="bg-white/50 p-4 rounded-3xl border-b-4 border-slate-200 text-center"
                >
                  <div className="flex justify-center mb-1 text-[#0055AB]">
                    {item.icon}
                  </div>
                  <p className="text-[9px] font-black uppercase tracking-tighter">
                    {item.text}
                  </p>
                  <p className="text-[7px] text-slate-400 font-bold uppercase">
                    {item.sub}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* KANAN: INFORMASI & ACTION */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-5 flex flex-col"
          >
            <div className="sticky top-8">
              <span className="inline-block bg-white border-2 border-slate-100 text-[#0055AB] font-black uppercase text-[10px] tracking-[0.2em] px-4 py-1.5 rounded-full mb-4 shadow-sm">
                {product.category || "General"}
              </span>

              <h1 className="text-4xl md:text-6xl font-[1000] italic uppercase tracking-tighter text-slate-900 mb-2 leading-[0.9]">
                {product.name}
              </h1>

              <div className="flex items-center gap-2 mb-8">
                <div className="flex text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={14} fill="currentColor" />
                  ))}
                </div>
                <span className="text-xs font-bold text-slate-400">
                  (4.9 Master Builder Reviews)
                </span>
              </div>

              <div className="bg-white rounded-[30px] p-6 md:p-8 border-b-8 border-slate-200 mb-6">
                <div className="flex flex-col gap-1 mb-6">
                  <span className="text-xs font-black text-slate-300 uppercase tracking-widest line-through leading-none">
                    {formatIDR(product.price * 1.15)}
                  </span>
                  <div className="flex items-baseline gap-3">
                    <p className="text-4xl md:text-5xl font-[1000] text-[#D11013] italic tracking-tighter">
                      {formatIDR(product.price)}
                    </p>
                    <span className="bg-red-100 text-red-600 text-[10px] font-black px-2 py-1 rounded-lg uppercase">
                      -15% OFF
                    </span>
                  </div>
                </div>

                <p className="text-slate-500 font-medium mb-8 leading-relaxed text-sm md:text-base">
                  {product.description ||
                    "The ultimate building experience awaits. Craft your own masterpiece with this exclusive set, featuring premium details and authentic design."}
                </p>

                {/* Quantity & Stock */}
                <div className="flex flex-wrap items-center gap-6 mb-8">
                  <div className="flex items-center bg-[#F3F4F6] rounded-2xl p-1 border-2 border-slate-100">
                    <button
                      onClick={decrementQty}
                      className="w-10 h-10 flex items-center justify-center hover:bg-white rounded-xl transition-colors text-slate-600 disabled:opacity-30"
                      disabled={quantity <= 1}
                    >
                      <Minus size={18} strokeWidth={3} />
                    </button>
                    <span className="w-12 text-center font-[1000] text-lg italic">
                      {quantity}
                    </span>
                    <button
                      onClick={incrementQty}
                      className="w-10 h-10 flex items-center justify-center hover:bg-white rounded-xl transition-colors text-slate-600 disabled:opacity-30"
                      disabled={quantity >= product.stock}
                    >
                      <Plus size={18} strokeWidth={3} />
                    </button>
                  </div>

                  <div
                    className={`flex items-center gap-2 text-[11px] font-[1000] uppercase italic ${product.stock > 0 ? "text-green-500" : "text-red-500"}`}
                  >
                    <div
                      className={`w-2 h-2 rounded-full animate-pulse ${product.stock > 0 ? "bg-green-500" : "bg-red-500"}`}
                    />
                    {product.stock > 0
                      ? `${product.stock} Sets Ready To Ship`
                      : "Sold Out"}
                  </div>
                </div>

                {/* Main Action Button */}
                <button
                  disabled={product.stock <= 0}
                  className="group relative w-full bg-[#FFD500] text-black font-[1000] uppercase italic py-5 rounded-2xl shadow-[6px_6px_0_0_#CCAA00] active:translate-y-1 active:shadow-none transition-all disabled:opacity-50 disabled:grayscale overflow-hidden"
                >
                  <div className="relative z-10 flex items-center justify-center gap-3">
                    <ShoppingCart
                      strokeWidth={3}
                      className="group-hover:rotate-12 transition-transform"
                    />
                    Add to Master Bag
                  </div>
                  {/* Hover Shine Effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                </button>
              </div>

              {/* Additional Meta */}
              <div className="flex items-center justify-center gap-8 py-2">
                <div className="flex items-center gap-2 text-[9px] font-black text-slate-400 uppercase tracking-tighter">
                  <Package size={14} className="text-[#D11013]" /> Pieces:{" "}
                  {Math.floor(Math.random() * 500) + 100}+
                </div>
                <div className="flex items-center gap-2 text-[9px] font-black text-slate-400 uppercase tracking-tighter">
                  <Star size={14} className="text-[#FFD500]" /> Ages: 18+
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
