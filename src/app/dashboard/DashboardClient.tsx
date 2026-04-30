"use client";

import { motion, Variants } from "framer-motion";
import {
  ShoppingCart,
  PackageSearch,
  LogOut,
  Search,
  Filter,
  Star,
  Flame,
  Heart,
  ChevronRight,
  Truck,
  ShieldCheck,
  RotateCcw,
} from "lucide-react";
import Link from "next/link";
import { signOut } from "../auth/action";
import { useState } from "react";

const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

interface Product {
  id: string | number;
  name: string;
  price: number;
  image_url?: string;
  category?: string;
}

// Tambahkan userEmail ke dalam interface props
interface DashboardClientProps {
  initialProducts: Product[];
  userEmail?: string;
}

export default function DashboardClient({
  initialProducts,
  userEmail = "master.builder@brick.com", // Fallback jika data email delay
}: DashboardClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const handleLogout = async () => {
    await signOut();
  };

  const categories = [
    "All",
    "Architecture",
    "Technic",
    "Star Wars",
    "Classic",
    "Ninjago",
    "Ideas",
  ];

  return (
    <main className="min-h-screen bg-[#F2F4F7] font-sans relative">
      <div
        className="fixed inset-0 opacity-[0.03] pointer-events-none z-0"
        style={{
          backgroundImage: "radial-gradient(#000 20%, transparent 20%)",
          backgroundSize: "30px 30px",
        }}
      />

      {/* TOP PROMO BAR */}
      <div className="bg-[#FFD500] py-2 text-center border-b-4 border-black/10">
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-black">
          Free Delivery for Master Builders on orders over Rp 2.000.000! 🧱
        </p>
      </div>

      {/* NAVBAR */}
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="sticky top-0 z-[60] bg-white border-b-4 border-[#E5E7EB] px-6 py-4"
      >
        <div className="max-w-[1400px] mx-auto flex items-center gap-8">
          <Link href="/" className="flex items-center gap-3 shrink-0">
            <div className="w-12 h-12 bg-[#D11013] rounded-xl shadow-[4px_4px_0_0_#A80D0F] flex items-center justify-center border-2 border-white/20">
              <div className="grid grid-cols-2 gap-1">
                {[...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    className="w-2 h-2 bg-white/30 rounded-full shadow-inner"
                  />
                ))}
              </div>
            </div>
            <span className="text-2xl font-[1000] tracking-tighter uppercase italic">
              BRICK<span className="text-[#D11013]">SHOP</span>
            </span>
          </Link>

          <div className="flex-1 max-w-xl relative group hidden lg:block">
            <input
              type="text"
              placeholder="Search by theme, set number, or name..."
              className="w-full bg-[#F3F4F6] border-3 border-transparent focus:border-[#FFD500] rounded-2xl py-3 pl-12 pr-4 font-bold text-sm outline-none transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#D11013]"
              size={20}
            />
          </div>

          <div className="flex items-center gap-4 ml-auto">
            <div className="hidden xl:flex flex-col items-end">
              <span className="text-[10px] font-black text-slate-400 uppercase">
                Master Builder
              </span>
              {/* NAMA EMAIL DINAMIS */}
              <span className="text-sm font-black text-[#0055AB] lowercase">
                {userEmail}
              </span>
            </div>

            <motion.button
              whileHover={{ scale: 1.1 }}
              className="p-3 bg-white border-2 border-slate-100 rounded-xl text-slate-600 relative"
            >
              <Heart size={22} />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#D11013] border-2 border-white rounded-full" />
            </motion.button>

            <motion.button
              whileHover={{ y: -2 }}
              className="bg-[#0055AB] text-white px-6 py-3 rounded-xl shadow-[6px_6px_0_0_#003366] flex items-center gap-3 border-2 border-white/10"
            >
              <ShoppingCart size={22} strokeWidth={3} />
              <div className="flex flex-col items-start leading-none">
                <span className="text-[10px] font-black uppercase opacity-70">
                  Bag
                </span>
                <span className="text-sm font-black italic">Rp 0</span>
              </div>
            </motion.button>

            <button
              onClick={handleLogout}
              className="ml-2 p-2 text-slate-300 hover:text-red-600 transition-colors"
            >
              <LogOut size={24} />
            </button>
          </div>
        </div>
      </motion.nav>

      <div className="max-w-[1400px] mx-auto px-6 py-8 relative z-10">
        {/* HERO BANNER */}
        <section className="mb-12 grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-[#0055AB] rounded-[40px] p-10 relative overflow-hidden flex flex-col justify-center min-h-[350px] shadow-[8px_8px_0_0_rgba(0,85,171,0.2)]">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl" />
            <h1 className="text-5xl font-[1000] text-white italic uppercase tracking-tighter mb-4 z-10 leading-none">
              REBUILD THE <br />
              <span className="text-[#FFD500]">WORLD</span>
            </h1>
            <p className="text-white/80 font-bold max-w-sm mb-8 z-10">
              Welcome back,{" "}
              <span className="text-[#FFD500]">{userEmail.split("@")[0]}</span>!
              Ready to complete your collection today?
            </p>
            <button className="bg-[#FFD500] text-black font-[1000] uppercase italic px-8 py-4 rounded-2xl w-fit shadow-[4px_4px_0_0_#CCAA00] hover:translate-y-1 hover:shadow-none transition-all">
              Shop Collection
            </button>
          </div>
          <div className="bg-[#D11013] rounded-[40px] p-8 flex flex-col justify-end shadow-[8px_8px_0_0_rgba(209,16,19,0.2)] relative overflow-hidden">
            <Flame
              className="absolute top-10 right-10 text-white/20"
              size={120}
            />
            <h2 className="text-3xl font-[1000] text-white italic uppercase leading-none mb-2">
              Hard to Find
            </h2>
            <p className="text-white/70 text-xs font-black uppercase tracking-widest mb-6">
              Exclusives & Retiring Soon
            </p>
            <button className="bg-white text-[#D11013] font-black uppercase text-xs px-6 py-3 rounded-xl w-fit shadow-[4px_4px_0_0_#A80D0F]">
              View All
            </button>
          </div>
        </section>

        {/* TRUST BAR */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-16">
          {[
            {
              icon: <Truck size={20} />,
              label: "Fast Shipping",
              sub: "2-3 Working Days",
              color: "text-[#0055AB]",
            },
            {
              icon: <ShieldCheck size={20} />,
              label: "Official Store",
              sub: "100% Genuine Bricks",
              color: "text-[#D11013]",
            },
            {
              icon: <RotateCcw size={20} />,
              label: "Easy Returns",
              sub: "30 Days Guarantee",
              color: "text-[#FFD500]",
            },
          ].map((item, i) => (
            <div
              key={i}
              className="bg-white p-6 rounded-[30px] border-b-4 border-slate-200 flex items-center gap-4 shadow-sm"
            >
              <div className={`${item.color}`}>{item.icon}</div>
              <div>
                <p className="text-sm font-black uppercase tracking-tighter">
                  {item.label}
                </p>
                <p className="text-[10px] text-slate-400 font-bold uppercase">
                  {item.sub}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-10">
          {/* SIDEBAR */}
          <aside className="w-64 shrink-0 hidden lg:block">
            <div className="sticky top-32 space-y-8">
              <div>
                <h4 className="text-sm font-[1000] uppercase italic tracking-widest mb-4 flex items-center justify-between">
                  Themes <ChevronRight size={16} className="text-[#D11013]" />
                </h4>
                <div className="space-y-2">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`block w-full text-left px-4 py-2 rounded-xl text-xs font-black uppercase transition-all ${
                        selectedCategory === cat
                          ? "bg-[#FFD500] text-black shadow-[3px_3px_0_0_#CCAA00]"
                          : "text-slate-400 hover:bg-slate-100"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-6 bg-[#0055AB] rounded-[30px] text-white shadow-lg">
                <p className="text-[10px] font-black uppercase mb-2 opacity-70 tracking-widest">
                  Master Tip:
                </p>
                <p className="text-xs font-bold leading-relaxed italic">
                  "Keep building! Check {userEmail.split("@")[0]}'s inbox for
                  special VIP vouchers."
                </p>
              </div>
            </div>
          </aside>

          {/* MAIN PRODUCT GRID */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-[1000] uppercase italic tracking-tighter">
                Discover <span className="text-[#D11013]">Latest Sets</span>
              </h2>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-slate-400 font-bold text-[10px] uppercase bg-white px-4 py-2 rounded-full border-2 border-slate-100">
                  <Filter size={12} /> Sort by:{" "}
                  <span className="text-black">Recommended</span>
                </div>
              </div>
            </div>

            {initialProducts.length === 0 ? (
              <div className="text-center py-32 bg-white rounded-[50px] shadow-sm border-b-8 border-slate-200">
                <PackageSearch
                  className="mx-auto mb-4 text-slate-200"
                  size={80}
                />
                <p className="text-slate-400 font-black uppercase tracking-widest">
                  No products in vault
                </p>
              </div>
            ) : (
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-8"
              >
                {initialProducts.map((product) => (
                  <motion.div
                    key={product.id}
                    variants={fadeInUp}
                    whileHover={{ y: -8 }}
                    className="group bg-white rounded-[40px] p-6 shadow-sm border-b-8 border-slate-200 flex flex-col relative overflow-hidden"
                  >
                    <div className="absolute top-6 left-6 z-20 flex flex-col gap-2">
                      <div className="bg-[#D11013] text-white flex items-center gap-1.5 px-4 py-1.5 rounded-full shadow-lg border-2 border-white/20">
                        <Star size={12} fill="currentColor" />
                        <span className="text-[10px] font-[1000] uppercase italic tracking-wider">
                          New
                        </span>
                      </div>
                    </div>

                    <div className="aspect-square bg-[#F8F9FB] rounded-[30px] overflow-hidden mb-6 relative flex items-center justify-center p-8">
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500"
                      />
                    </div>

                    <div className="flex-1 flex flex-col">
                      <div className="flex items-center gap-1 mb-3">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            size={12}
                            className="fill-[#FFD500] text-[#FFD500]"
                          />
                        ))}
                        <span className="text-[10px] text-slate-400 font-black ml-2 uppercase">
                          4.9 Rating
                        </span>
                      </div>

                      <h3 className="font-[1000] text-xl uppercase italic mb-6 leading-tight line-clamp-2 min-h-[3.5rem] tracking-tight group-hover:text-[#D11013] transition-colors">
                        {product.name}
                      </h3>

                      <div className="mt-auto pt-6 border-t-2 border-dashed border-slate-100 flex items-center justify-between">
                        <div>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter line-through">
                            Rp {(product.price * 1.2).toLocaleString("id-ID")}
                          </p>
                          <p className="font-[1000] text-2xl italic text-[#0055AB] tracking-tighter">
                            Rp {product.price.toLocaleString("id-ID")}
                          </p>
                        </div>

                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          className="bg-[#D11013] text-white p-4 rounded-2xl shadow-[6px_6px_0_0_#A80D0F] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center border-2 border-white/10"
                        >
                          <ShoppingCart size={20} strokeWidth={3} />
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
