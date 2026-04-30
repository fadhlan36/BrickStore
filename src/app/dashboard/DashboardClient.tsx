"use client";

import { motion, Variants, AnimatePresence } from "framer-motion";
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
  Menu,
  X,
  User,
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

interface DashboardClientProps {
  initialProducts: Product[];
  userEmail?: string;
}

export default function DashboardClient({
  initialProducts,
  userEmail = "master.builder@brick.com", //
}: DashboardClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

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
      <div className="bg-[#FFD500] py-2 px-4 text-center border-b-4 border-black/10 relative z-[70]">
        <p className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.1em] md:tracking-[0.2em] text-black">
          Free Delivery for Master Builders on orders over Rp 2.000.000! 🧱
        </p>
      </div>

      {/* NAVBAR */}
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="sticky top-0 z-[60] bg-white border-b-4 border-[#E5E7EB] px-4 md:px-6 py-4"
      >
        <div className="max-w-[1400px] mx-auto flex items-center justify-between lg:justify-start gap-4 md:gap-8">
          <Link href="/" className="flex items-center gap-2 md:gap-3 shrink-0">
            <div className="w-10 h-10 md:w-12 md:h-12 bg-[#D11013] rounded-xl shadow-[3px_3px_0_0_#A80D0F] md:shadow-[4px_4px_0_0_#A80D0F] flex items-center justify-center border-2 border-white/20">
              <div className="grid grid-cols-2 gap-0.5 md:gap-1">
                {[...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    className="w-1.5 h-1.5 md:w-2 md:h-2 bg-white/30 rounded-full shadow-inner"
                  />
                ))}
              </div>
            </div>
            <span className="text-xl md:text-2xl font-[1000] tracking-tighter uppercase italic">
              BRICK<span className="text-[#D11013]">SHOP</span>
            </span>
          </Link>

          {/* Search - Desktop Only */}
          <div className="flex-1 max-w-xl relative group hidden lg:block">
            <input
              type="text"
              placeholder="Search sets..."
              className="w-full bg-[#F3F4F6] border-3 border-transparent focus:border-[#FFD500] rounded-2xl py-3 pl-12 pr-4 font-bold text-sm outline-none transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#D11013]"
              size={20}
            />
          </div>

          <div className="flex items-center gap-2 md:gap-4 ml-auto">
            {/* EMAIL DISPLAY - DESKTOP */}
            <div className="hidden xl:flex flex-col items-end mr-2">
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                Master Builder
              </span>
              <span className="text-xs font-black text-[#0055AB] lowercase">
                {userEmail}
              </span>
            </div>

            <motion.button
              whileHover={{ scale: 1.1 }}
              className="p-2.5 bg-white border-2 border-slate-100 rounded-xl text-slate-600 relative hidden sm:block"
            >
              <Heart className="w-5 h-5 md:w-6 md:h-6" />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-[#D11013] border-2 border-white rounded-full" />
            </motion.button>

            <motion.button
              whileHover={{ y: -2 }}
              className="bg-[#0055AB] text-white px-3 md:px-6 py-2.5 md:py-3 rounded-xl shadow-[4px_4px_0_0_#003366] flex items-center gap-2 border-2 border-white/10"
            >
              <ShoppingCart className="w-5 h-5 md:w-6 md:h-6" strokeWidth={3} />
              <div className="flex flex-col items-start leading-none hidden xs:flex">
                <span className="text-[8px] font-black uppercase opacity-70">
                  Bag
                </span>
                <span className="text-xs font-black italic">Rp 0</span>
              </div>
            </motion.button>

            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-600"
            >
              <Menu size={24} />
            </button>

            <button
              onClick={handleLogout}
              className="hidden lg:block ml-2 p-2 text-slate-300 hover:text-red-600 transition-colors"
            >
              <LogOut size={24} />
            </button>
          </div>
        </div>
      </motion.nav>

      {/* MOBILE SIDEBAR */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-black/60 z-[70] lg:hidden"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              className="fixed inset-y-0 right-0 w-72 bg-white p-6 z-[80] lg:hidden flex flex-col shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6">
                <span className="font-black text-xs uppercase text-slate-400">
                  Navigation
                </span>
                <button onClick={() => setIsSidebarOpen(false)}>
                  <X size={24} />
                </button>
              </div>

              {/* EMAIL DISPLAY - MOBILE SIDEBAR */}
              <div className="mb-8 p-4 bg-[#F8F9FB] rounded-2xl border-2 border-slate-100 flex items-center gap-3">
                <div className="w-10 h-10 bg-[#FFD500] rounded-full flex items-center justify-center shadow-[2px_2px_0_0_#CCAA00]">
                  <User size={20} className="text-black" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[8px] font-[1000] uppercase text-slate-400">
                    Master Builder
                  </span>
                  <span className="text-[11px] font-black text-[#0055AB] truncate w-40">
                    {userEmail}
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <span className="text-[10px] font-black uppercase text-slate-300 px-2 tracking-widest">
                  Themes
                </span>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => {
                      setSelectedCategory(cat);
                      setIsSidebarOpen(false);
                    }}
                    className={`block w-full text-left px-4 py-3 rounded-xl text-xs font-black uppercase ${selectedCategory === cat ? "bg-[#FFD500] text-black shadow-[3px_3px_0_0_#CCAA00]" : "text-slate-400"}`}
                  >
                    {cat}
                  </button>
                ))}
                <hr className="my-4 border-slate-100" />
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 text-red-600 font-black text-xs uppercase px-4"
                >
                  <LogOut size={18} /> Logout Account
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="max-w-[1400px] mx-auto px-3 md:px-6 py-6 md:py-8 relative z-10">
        {/* HERO */}
        <section className="mb-8 md:mb-12 grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
          <div className="lg:col-span-2 bg-[#0055AB] rounded-[30px] md:rounded-[40px] p-6 md:p-10 relative overflow-hidden flex flex-col justify-center min-h-[220px] md:min-h-[350px] shadow-[6px_6px_0_0_rgba(0,85,171,0.15)]">
            <div className="absolute top-0 right-0 w-48 md:w-64 h-48 md:h-64 bg-white/10 rounded-full -mr-10 -mt-10 blur-3xl" />
            <h1 className="text-2xl md:text-5xl font-[1000] text-white italic uppercase tracking-tighter mb-4 z-10 leading-none">
              REBUILD THE <br /> <span className="text-[#FFD500]">WORLD</span>
            </h1>
            <p className="text-white/80 font-bold max-w-sm mb-6 z-10 text-[10px] md:text-base">
              Ready to complete your collection, Master Builder?
            </p>
            <button className="bg-[#FFD500] text-black font-[1000] uppercase italic px-6 py-3 md:px-8 md:py-4 rounded-xl md:rounded-2xl w-fit shadow-[4px_4px_0_0_#CCAA00] active:translate-y-1 transition-all z-10 text-xs md:text-base">
              Shop Collection
            </button>
          </div>
          <div className="bg-[#D11013] rounded-[30px] md:rounded-[40px] p-6 md:p-8 flex flex-col justify-end shadow-[6px_6px_0_0_rgba(209,16,19,0.15)] relative overflow-hidden min-h-[180px]">
            <Flame className="absolute top-4 right-4 md:top-8 md:right-8 text-white/20 w-16 h-16 md:w-28 md:h-28" />
            <h2 className="text-xl md:text-3xl font-[1000] text-white italic uppercase leading-none mb-2">
              Hard to Find
            </h2>
            <button className="bg-white text-[#D11013] font-black uppercase text-[10px] px-4 py-2 rounded-lg w-fit shadow-[3px_3px_0_0_#A80D0F]">
              View All
            </button>
          </div>
        </section>

        {/* TRUST BAR */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10 md:mb-16">
          {[
            {
              icon: <Truck className="w-5 h-5" />,
              label: "Fast Delivery",
              sub: "2-3 Days",
              color: "text-[#0055AB]",
            },
            {
              icon: <ShieldCheck className="w-5 h-5" />,
              label: "Official Store",
              sub: "100% Original",
              color: "text-[#D11013]",
            },
            {
              icon: <RotateCcw className="w-5 h-5" />,
              label: "Easy Returns",
              sub: "30 Day Window",
              color: "text-[#FFD500]",
            },
          ].map((item, i) => (
            <div
              key={i}
              className="bg-white p-4 md:p-6 rounded-[25px] md:rounded-[30px] border-b-4 border-slate-200 flex items-center gap-4"
            >
              <div className={item.color}>{item.icon}</div>
              <div>
                <p className="text-[10px] md:text-sm font-black uppercase tracking-tighter">
                  {item.label}
                </p>
                <p className="text-[8px] md:text-[10px] text-slate-400 font-bold uppercase">
                  {item.sub}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* SIDEBAR DESKTOP */}
          <aside className="w-64 shrink-0 hidden lg:block">
            <div className="sticky top-32 space-y-6">
              <h4 className="text-sm font-[1000] uppercase italic tracking-widest flex items-center justify-between">
                Themes <ChevronRight size={16} />
              </h4>
              <div className="space-y-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`block w-full text-left px-4 py-2 rounded-xl text-xs font-black uppercase transition-all ${selectedCategory === cat ? "bg-[#FFD500] text-black shadow-[3px_3px_0_0_#CCAA00]" : "text-slate-400 hover:bg-slate-100"}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* PRODUCT GRID */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl md:text-3xl font-[1000] uppercase italic tracking-tighter">
                Latest <span className="text-[#D11013]">Sets</span>
              </h2>
              <div className="flex items-center gap-2 text-slate-400 font-bold text-[9px] md:text-[10px] uppercase bg-white px-3 py-1.5 rounded-full border-2 border-slate-100">
                <Filter size={12} /> Sort
              </div>
            </div>

            {initialProducts.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-[40px] border-b-8 border-slate-200">
                <PackageSearch className="mx-auto mb-4 text-slate-200 w-16 h-16 md:w-20 md:h-20" />
                <p className="text-slate-400 font-black uppercase tracking-widest text-xs">
                  No sets found
                </p>
              </div>
            ) : (
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-2 md:grid-cols-2 xl:grid-cols-3 gap-3 md:gap-8"
              >
                {initialProducts.map((product) => (
                  <motion.div
                    key={product.id}
                    variants={fadeInUp}
                    whileHover={{ y: -5 }}
                    className="group bg-white rounded-[25px] md:rounded-[40px] p-3 md:p-6 shadow-sm border-b-4 md:border-b-8 border-slate-200 flex flex-col relative overflow-hidden"
                  >
                    <div className="absolute top-2 left-2 md:top-5 md:left-5 z-20">
                      <div className="bg-[#D11013] text-white flex items-center gap-1 px-2 md:px-3 py-0.5 md:py-1 rounded-full shadow-lg border border-white/20">
                        <Star className="w-2 h-2 md:w-3 md:h-3 fill-currentColor" />
                        <span className="text-[7px] md:text-[10px] font-black uppercase italic">
                          New
                        </span>
                      </div>
                    </div>

                    <div className="aspect-square bg-[#F8F9FB] rounded-[18px] md:rounded-[30px] overflow-hidden mb-3 md:mb-6 flex items-center justify-center p-3 md:p-8">
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500"
                      />
                    </div>

                    <div className="flex-1 flex flex-col">
                      <h3 className="font-[1000] text-[10px] md:text-lg uppercase italic mb-2 md:mb-4 leading-tight line-clamp-2 min-h-[1.5rem] md:min-h-[3rem] tracking-tight group-hover:text-[#D11013] transition-colors">
                        {product.name}
                      </h3>

                      <div className="mt-auto pt-3 md:pt-6 border-t border-dashed border-slate-100 flex flex-col xs:flex-row items-start xs:items-center justify-between gap-2">
                        <div>
                          <p className="text-[8px] md:text-[10px] font-black text-slate-300 uppercase tracking-tighter line-through">
                            Rp {(product.price * 1.2).toLocaleString("id-ID")}
                          </p>
                          <p className="font-[1000] text-xs md:text-xl italic text-[#0055AB] tracking-tighter leading-none">
                            Rp {product.price.toLocaleString("id-ID")}
                          </p>
                        </div>

                        <motion.button
                          whileTap={{ scale: 0.9 }}
                          className="bg-[#D11013] text-white p-2 md:p-3.5 rounded-xl md:rounded-2xl shadow-[3px_3px_0_0_#A80D0F] md:shadow-[5px_5px_0_0_#A80D0F] hover:translate-y-0.5 transition-all flex items-center justify-center border border-white/10 w-full xs:w-auto"
                        >
                          <ShoppingCart
                            className="w-3.5 h-3.5 md:w-5 md:h-5"
                            strokeWidth={3}
                          />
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
