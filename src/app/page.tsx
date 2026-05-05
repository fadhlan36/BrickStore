"use client";

import { motion, Variants } from "framer-motion";
import Link from "next/link";
import {
  ArrowRight,
  Star,
  Sparkles,
  Box,
  Trophy,
  Zap,
  Heart,
} from "lucide-react";

// Animation Variants
const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
  },
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.2 },
  },
};

const marqueeVariants: Variants = {
  animate: {
    x: [0, -1000],
    transition: {
      x: {
        repeat: Infinity,
        repeatType: "loop",
        duration: 20,
        ease: "linear",
      },
    },
  },
};

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-white font-sans overflow-hidden">
      {/* Pattern Studs Lego Background */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(#000 20%, transparent 20%)",
          backgroundSize: "30px 30px",
        }}
      />

      {/* Playful Navbar */}
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="max-w-7xl mx-auto px-6 h-24 flex items-center justify-between relative z-50"
      >
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="flex items-center gap-3 cursor-pointer"
        >
          <div className="w-12 h-12 bg-[#D11013] rounded-xl shadow-[4px_4px_0px_0px_#A80D0F] flex items-center justify-center">
            <div className="grid grid-cols-2 gap-1">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="w-2 h-2 bg-white/30 rounded-full" />
              ))}
            </div>
          </div>
          <span className="text-3xl font-[900] tracking-tighter uppercase italic">
            BRICK<span className="text-[#D11013]">SHOP</span>
          </span>
        </motion.div>

        <div className="hidden md:flex gap-8 font-black uppercase text-xs tracking-[0.2em] text-slate-400">
          {["Catalog", "Rare Sets", "Community"].map((item) => (
            <motion.a
              key={item}
              href="#"
              whileHover={{ color: "#D11013", y: -2 }}
              className="transition-colors"
            >
              {item}
            </motion.a>
          ))}
        </div>

        <Link href="/dashboard">
          <motion.button
            whileHover={{ scale: 1.05, y: 2, boxShadow: "none" }}
            whileTap={{ scale: 0.95 }}
            className="bg-[#FFD500] text-black px-6 py-3 rounded-xl font-black uppercase text-xs tracking-widest shadow-[4px_4px_0px_0px_#CCAA00]"
          >
            Enter Shop
          </motion.button>
        </Link>
      </motion.nav>

      {/* Hero Section */}
      <section className="relative pt-12 pb-32 px-6">
        {/* Floating Elements */}
        <motion.div
          animate={{ y: [0, -20, 0], rotate: [12, 15, 12] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-20 left-[5%] w-16 h-16 bg-[#0055AB] rounded-2xl flex items-center justify-center shadow-[4px_4px_0px_0px_#003366] hidden md:flex"
        >
          <Box className="text-white/50" />
        </motion.div>

        <motion.div
          animate={{ scale: [1, 1.2, 1], rotate: [-12, -8, -12] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-40 right-[10%] w-12 h-12 bg-[#D11013] rounded-lg shadow-[4px_4px_0px_0px_#A80D0F] hidden md:block"
        />

        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="relative z-10 text-center lg:text-left"
          >
            <motion.div
              variants={fadeInUp}
              className="inline-flex items-center gap-2 bg-[#0055AB] text-white px-5 py-2 rounded-full mb-8 shadow-lg shadow-blue-200"
            >
              <Zap size={16} fill="currentColor" className="text-yellow-400" />
              <span className="text-xs font-black uppercase tracking-wider">
                Unleash The Master Builder
              </span>
            </motion.div>

            <motion.h1
              variants={fadeInUp}
              className="text-7xl md:text-[110px] font-[1000] tracking-tighter leading-[0.85] mb-10 uppercase italic"
            >
              BUILD <br />
              <span className="text-[#D11013] drop-shadow-[6px_6px_0px_#FFD500]">
                YOUR OWN
              </span>{" "}
              <br />
              <span className="text-[#0055AB]">LEGACY.</span>
            </motion.h1>

            <motion.p
              variants={fadeInUp}
              className="text-slate-600 text-lg md:text-xl font-bold max-w-lg mb-12 leading-relaxed uppercase tracking-tight"
            >
              Dari set langka hingga koleksi terbaru. Temukan keajaiban dalam
              setiap kepingan balok.
            </motion.p>

            <motion.div variants={fadeInUp}>
              <Link
                href="/dashboard"
                className="bg-[#D11013] text-white px-12 py-6 rounded-[2rem] text-2xl font-[900] uppercase tracking-tighter shadow-[0_10px_0_0_#A80D0F] hover:translate-y-2 hover:shadow-none transition-all inline-flex items-center gap-4 group"
              >
                Start Shopping{" "}
                <ArrowRight
                  className="group-hover:translate-x-3 transition-transform"
                  strokeWidth={4}
                />
              </Link>
            </motion.div>
          </motion.div>

          {/* Hero Visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
            className="relative"
          >
            <div className="relative z-10 grid grid-cols-2 gap-6 p-4">
              <motion.div
                whileHover={{ rotate: 0, scale: 1.05 }}
                initial={{ rotate: -4 }}
                className="bg-white p-6 rounded-[40px] shadow-[20px_20px_60px_rgba(0,0,0,0.05)] border-2 border-slate-50 transition-all duration-500"
              >
                <div className="w-full aspect-square bg-[#FFD500] rounded-[30px] flex items-center justify-center mb-4">
                  <Trophy
                    size={48}
                    className="text-[#A80D0F]"
                    strokeWidth={2.5}
                  />
                </div>
                <p className="text-center font-black uppercase text-xs">
                  Rare Sets
                </p>
              </motion.div>

              <motion.div
                whileHover={{ rotate: 0, scale: 1.05 }}
                initial={{ rotate: 6, y: 48 }}
                className="bg-white p-6 rounded-[40px] shadow-[20px_20px_60px_rgba(0,0,0,0.05)] border-2 border-slate-50 transition-all duration-500"
              >
                <div className="w-full aspect-square bg-[#0055AB] rounded-[30px] flex items-center justify-center mb-4 text-white">
                  <Heart size={48} fill="currentColor" strokeWidth={2.5} />
                </div>
                <p className="text-center font-black uppercase text-xs">
                  Fan Favorite
                </p>
              </motion.div>
            </div>
            <motion.div
              animate={{ rotate: [12, 15, 12], scale: [1, 1.05, 1] }}
              transition={{ duration: 6, repeat: Infinity }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[80%] bg-[#D11013]/5 rounded-[100px] -z-10"
            />
          </motion.div>
        </div>
      </section>

      {/* Infinite Scrolling Banner */}
      <div className="bg-[#FFD500] py-4 border-y-4 border-black overflow-hidden flex whitespace-nowrap relative z-20">
        <motion.div
          variants={marqueeVariants}
          animate="animate"
          className="flex"
        >
          {[...Array(20)].map((_, i) => (
            <span
              key={i}
              className="text-black font-[1000] uppercase text-2xl mx-10 italic"
            >
              BUILD ANYTHING • BE ANYTHING • COLLECT THEM ALL •
            </span>
          ))}
        </motion.div>
      </div>

      {/* Features Section */}
      <section className="bg-[#F8F9FB] py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <h2 className="text-4xl md:text-5xl font-[900] uppercase italic mb-4">
              Why Choose <span className="text-[#D11013]">BrickShop?</span>
            </h2>
            <motion.div
              initial={{ width: 0 }}
              whileInView={{ width: 96 }}
              className="h-2 bg-[#FFD500] mx-auto rounded-full"
            />
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid md:grid-cols-3 gap-8"
          >
            {[
              {
                title: "Vault Protection",
                desc: "Set langka dijaga seperti harta karun.",
                color: "#D11013",
                icon: Box,
              },
              {
                title: "Master Builder Support",
                desc: "Tim ahli yang siap bantu build kamu.",
                color: "#0055AB",
                icon: Sparkles,
              },
              {
                title: "Brick Points",
                desc: "Beli lebih banyak, raih poin gratis.",
                color: "#FFD500",
                icon: Star,
              },
            ].map((item, i) => (
              <motion.div
                key={i}
                variants={fadeInUp}
                whileHover={{ y: -15 }}
                className="group relative bg-white p-12 rounded-[50px] shadow-[0_10px_40px_rgba(0,0,0,0.03)] border-b-[10px] border-slate-200 hover:border-[#FFD500] transition-all overflow-hidden"
              >
                <div className="absolute top-[-20px] right-[-20px] w-24 h-24 bg-slate-50 rounded-full group-hover:scale-[4] transition-transform duration-700 -z-10" />
                <div
                  className="w-16 h-16 mb-8 rounded-2xl flex items-center justify-center text-white shadow-lg"
                  style={{ backgroundColor: item.color }}
                >
                  <item.icon size={32} strokeWidth={2.5} />
                </div>
                <h3 className="text-2xl font-[900] uppercase tracking-tighter mb-4">
                  {item.title}
                </h3>
                <p className="text-slate-500 font-bold uppercase text-[10px] tracking-widest leading-loose">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black text-white py-20 px-6">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-12"
        >
          <div className="text-center md:text-left">
            <div className="text-3xl font-[900] tracking-tighter uppercase italic mb-4">
              BRICK<span className="text-[#D11013]">SHOP</span>
            </div>
            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[0.5em]">
              The Ultimate Lego Experience
            </p>
          </div>
          <div className="flex gap-10 font-black uppercase text-[10px] tracking-widest text-slate-400">
            {["Privacy", "Terms", "Cookies"].map((link) => (
              <motion.a key={link} href="#" whileHover={{ color: "white" }}>
                {link}
              </motion.a>
            ))}
          </div>
        </motion.div>
      </footer>
    </main>
  );
}
