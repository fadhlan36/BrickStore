"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { signUp } from "../auth/action";
import { UserPlus, Mail, Key, ChevronRight, Loader2 } from "lucide-react";
import Link from "next/link";

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signUp(email, password);
      alert("Register succesfull, you're joined the member");
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F0F2F5] flex items-center justify-center p-6 relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.05] pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(#000 20%, transparent 20%)",
          backgroundSize: "30px 30px",
        }}
      />

      <motion.div
        initial={{ x: 50, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        className="max-w-md w-full bg-white border-b-[12px] border-[#D11013] rounded-[40px] shadow-[0_30px_60px_rgba(0,0,0,0.1)] p-10 relative z-10"
      >
        <div className="flex justify-center mb-6">
          <motion.div
            whileHover={{ scale: 1.1, rotate: -10 }}
            className="w-16 h-16 bg-[#D11013] rounded-2xl flex items-center justify-center shadow-[4px_4px_0px_0px_#A80D0F] border-4 border-white text-white"
          >
            <UserPlus size={30} strokeWidth={3} />
          </motion.div>
        </div>

        <div className="text-center mb-8">
          <h1 className="text-3xl font-[1000] tracking-tighter uppercase italic leading-none mb-2">
            JOIN THE <span className="text-[#D11013]">CREW</span>
          </h1>
          <p className="text-slate-400 font-bold uppercase text-[9px] tracking-[0.2em]">
            Start your legacy today
          </p>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">
              Email
            </label>
            <div className="relative">
              <Mail
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"
                size={18}
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-50 border-2 border-slate-100 p-4 pl-12 rounded-2xl focus:border-[#D11013] outline-none transition-all font-bold text-sm"
                placeholder="new.builder@brickshop.com"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2">
              Password
            </label>
            <div className="relative">
              <Key
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300"
                size={18}
              />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-50 border-2 border-slate-100 p-4 pl-12 rounded-2xl focus:border-[#D11013] outline-none transition-all font-bold text-sm"
                placeholder="••••••••"
              />
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={loading}
            className="w-full bg-[#D11013] text-white p-5 rounded-2xl font-black uppercase text-xs tracking-[0.2em] shadow-[0_6px_0_0_#A80D0F] flex items-center justify-center gap-3 mt-6"
          >
            {loading ? (
              <Loader2 className="animate-spin" />
            ) : (
              <>
                Confirm Register <ChevronRight size={18} />
              </>
            )}
          </motion.button>
        </form>

        <div className="mt-8 pt-6 border-t-2 border-dashed border-slate-100 text-center">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">
            Already a member?
          </p>
          <Link
            href="/login"
            className="text-xs font-black uppercase italic text-slate-900 hover:text-[#D11013] underline decoration-2 underline-offset-4"
          >
            Back to Login
          </Link>
        </div>
      </motion.div>
    </main>
  );
}
