"use client";

import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  Plus,
  Search,
  LogOut,
  TrendingUp,
  AlertCircle,
  Edit3,
  Trash2,
} from "lucide-react";
import { signOut } from "../auth/action";
import { useState } from "react";

interface AdminProps {
  userEmail?: string;
  initialProducts: any[];
  initialOrders: any[];
}

export default function AdminDashboardClient({
  userEmail,
  initialProducts,
  initialOrders,
}: AdminProps) {
  const [view, setView] = useState<"products" | "orders">("products");

  return (
    <main className="min-h-screen bg-[#F2F4F7] font-sans flex">
      {/* SIDEBAR ADMIN */}
      <aside className="w-72 bg-white border-r-4 border-[#E5E7EB] p-8 flex flex-col shrink-0">
        <div className="flex items-center gap-3 mb-12">
          <div className="w-10 h-10 bg-[#D11013] rounded-lg shadow-[3px_3px_0_0_#A80D0F]" />
          <span className="font-[1000] text-xl italic uppercase tracking-tighter">
            ADMIN<span className="text-[#D11013]">HUB</span>
          </span>
        </div>

        <nav className="space-y-4 flex-1">
          <button
            onClick={() => setView("products")}
            className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-black uppercase text-xs transition-all ${view === "products" ? "bg-[#FFD500] text-black shadow-[4px_4px_0_0_#CCAA00]" : "text-slate-400 hover:bg-slate-50"}`}
          >
            <Package size={20} /> Inventory
          </button>
          <button
            onClick={() => setView("orders")}
            className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-black uppercase text-xs transition-all ${view === "orders" ? "bg-[#0055AB] text-white shadow-[4px_4px_0_0_#003366]" : "text-slate-400 hover:bg-slate-50"}`}
          >
            <ShoppingBag size={20} /> Orders
          </button>
        </nav>

        <div className="pt-8 border-t-2 border-dashed border-slate-200">
          <div className="mb-6">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
              Logged in as:
            </p>
            <p className="text-xs font-bold text-[#0055AB] truncate">
              {userEmail}
            </p>
          </div>
          <button
            onClick={() => signOut()}
            className="flex items-center gap-2 text-red-600 font-black uppercase text-[10px] hover:gap-4 transition-all"
          >
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </aside>

      {/* CONTENT AREA */}
      <section className="flex-1 p-10 overflow-y-auto h-screen">
        <header className="flex justify-between items-end mb-10">
          <div>
            <h1 className="text-4xl font-[1000] uppercase italic tracking-tighter">
              {view === "products" ? "Store Management" : "Customer Orders"}
            </h1>
            <p className="text-slate-400 font-bold uppercase text-xs tracking-widest mt-2">
              Welcome back, Chief Builder!
            </p>
          </div>
          {view === "products" && (
            <button className="bg-[#D11013] text-white px-8 py-4 rounded-2xl font-[1000] uppercase italic shadow-[6px_6px_0_0_#A80D0F] flex items-center gap-3 active:translate-y-1 active:shadow-none transition-all">
              <Plus size={20} strokeWidth={3} /> Add New Set
            </button>
          )}
        </header>

        {/* STATS ROW */}
        <div className="grid grid-cols-3 gap-6 mb-10">
          <div className="bg-white p-6 rounded-[35px] border-b-4 border-slate-200 flex items-center gap-5">
            <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-[#0055AB]">
              <TrendingUp />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase">
                Total Revenue
              </p>
              <p className="text-xl font-[1000]">Rp 45.200.000</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-[35px] border-b-4 border-slate-200 flex items-center gap-5">
            <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center text-[#D11013]">
              <AlertCircle />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase">
                Low Stock
              </p>
              <p className="text-xl font-[1000]">4 Sets Left</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-[35px] border-b-4 border-slate-200 flex items-center gap-5">
            <div className="w-14 h-14 bg-yellow-50 rounded-2xl flex items-center justify-center text-[#CCAA00]">
              <ShoppingBag />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase">
                Pending Orders
              </p>
              <p className="text-xl font-[1000]">{initialOrders.length}</p>
            </div>
          </div>
        </div>

        {/* DATA TABLE */}
        <div className="bg-white rounded-[40px] border-b-8 border-slate-200 overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 border-b-2 border-slate-100">
              <tr>
                <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400">
                  Details
                </th>
                <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400">
                  Category / Status
                </th>
                <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400">
                  Inventory / Price
                </th>
                <th className="px-8 py-5 text-[10px] font-black uppercase text-slate-400 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {view === "products"
                ? initialProducts.map((p) => (
                    <tr
                      key={p.id}
                      className="hover:bg-slate-50/50 transition-colors"
                    >
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-4">
                          <img
                            src={p.image_url}
                            className="w-14 h-14 object-contain bg-slate-100 rounded-xl"
                            alt=""
                          />
                          <div>
                            <p className="font-black text-sm uppercase tracking-tight">
                              {p.name}
                            </p>
                            <p className="text-[10px] text-slate-400 font-bold">
                              SET #{p.set_num}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-[10px] font-black uppercase">
                          {p.category}
                        </span>
                      </td>
                      <td className="px-8 py-6">
                        <p className="text-sm font-black">Stock: {p.stock}</p>
                        <p className="text-xs font-bold text-[#0055AB]">
                          Rp {p.price.toLocaleString()}
                        </p>
                      </td>
                      <td className="px-8 py-6 text-right">
                        <div className="flex justify-end gap-2">
                          <button className="p-2 text-slate-400 hover:text-blue-600 transition-colors">
                            <Edit3 size={18} />
                          </button>
                          <button className="p-2 text-slate-400 hover:text-red-600 transition-colors">
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                : initialOrders.map((o) => (
                    <tr key={o.id}>
                      <td className="px-8 py-6 font-black text-xs uppercase italic">
                        {o.order_id_midtrans || o.id.slice(0, 8)}
                      </td>
                      <td className="px-8 py-6">
                        <span
                          className={`px-4 py-1.5 rounded-full text-[9px] font-[1000] uppercase ${o.status === "completed" ? "bg-green-100 text-green-600" : "bg-yellow-100 text-yellow-600"}`}
                        >
                          {o.status}
                        </span>
                      </td>
                      <td className="px-8 py-6 font-black text-sm text-[#0055AB]">
                        Rp {o.total_amount.toLocaleString()}
                      </td>
                      <td className="px-8 py-6 text-right">
                        <button className="text-[10px] font-black uppercase bg-slate-100 px-4 py-2 rounded-xl hover:bg-black hover:text-white transition-all">
                          Details
                        </button>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
