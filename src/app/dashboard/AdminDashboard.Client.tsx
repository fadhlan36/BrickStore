"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  Package,
  ShoppingBag,
  Plus,
  LogOut,
  TrendingUp,
  AlertCircle,
  Edit3,
  Trash2,
  ImageOff,
  Menu,
  X,
} from "lucide-react";
import { signOut } from "../auth/action";
import { useState } from "react";
import { deleteProduct } from "./actions";
import ProductModal from "@/components/admin/ProductModal";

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
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);

  const handleEdit = (product: any) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const handleAddNew = () => {
    setSelectedProduct(null);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete "${name}"?`)) {
      try {
        await deleteProduct(id);
      } catch (error) {
        alert("Gagal menghapus produk");
      }
    }
  };

  const formatIDR = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const totalRevenue = initialOrders
    .filter((o) => o.payment_status === "paid")
    .reduce((acc, curr) => acc + curr.total_amount, 0);

  const lowStockCount = initialProducts.filter((p) => p.stock <= 5).length;

  return (
    <main className="min-h-screen bg-[#F2F4F7] font-sans flex flex-col md:flex-row relative">
      <AnimatePresence>
        {isModalOpen && (
          <ProductModal
            product={selectedProduct}
            onClose={() => setIsModalOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* MOBILE HEADER */}
      <div className="md:hidden flex items-center justify-between p-4 bg-white border-b-2 border-slate-200 sticky top-0 z-[55]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#D11013] rounded-lg" />
          <span className="font-black text-sm italic uppercase tracking-tighter">
            ADMIN<span className="text-[#D11013]">HUB</span>
          </span>
        </div>
        <button
          onClick={() => setIsSidebarOpen(true)}
          className="p-2 bg-slate-100 rounded-xl"
        >
          <Menu size={24} />
        </button>
      </div>

      {/* Sidebar Overlay (Mobile) */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-black/60 z-[70] md:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              className="fixed inset-y-0 left-0 w-72 bg-white p-8 flex flex-col z-[75] md:hidden"
            >
              <button
                onClick={() => setIsSidebarOpen(false)}
                className="absolute top-4 right-4 text-slate-400"
              >
                <X size={24} />
              </button>
              <SidebarContent
                userEmail={userEmail}
                view={view}
                setView={setView}
                setIsSidebarOpen={setIsSidebarOpen}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex sticky top-0 h-screen w-72 bg-white border-r-4 border-[#E5E7EB] p-8 flex-col shrink-0">
        <div className="flex items-center gap-3 mb-12">
          <div className="w-10 h-10 bg-[#D11013] rounded-lg shadow-[3px_3px_0_0_#A80D0F]" />
          <span className="font-[1000] text-xl italic uppercase tracking-tighter">
            ADMIN<span className="text-[#D11013]">HUB</span>
          </span>
        </div>
        <SidebarContent userEmail={userEmail} view={view} setView={setView} />
      </aside>

      {/* Main Content */}
      <section className="flex-1 p-4 md:p-10 w-full overflow-x-hidden">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-10">
          <div>
            <h1 className="text-3xl md:text-4xl font-[1000] uppercase italic tracking-tighter text-slate-900">
              {view === "products" ? "Vault Management" : "Shipment Logs"}
            </h1>
            <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.2em] mt-2">
              Status: Operation Ready
            </p>
          </div>
          {view === "products" && (
            <button
              onClick={handleAddNew}
              className="w-full md:w-auto bg-[#D11013] text-white px-8 py-4 rounded-2xl font-[1000] uppercase italic shadow-[6px_6px_0_0_#A80D0F] flex items-center justify-center gap-3 active:translate-y-1 active:shadow-none transition-all"
            >
              <Plus size={20} strokeWidth={4} /> Register New Set
            </button>
          )}
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6 mb-10">
          <StatCard
            title="Total Revenue"
            value={formatIDR(totalRevenue)}
            icon={<TrendingUp size={24} />}
            color="blue"
          />
          <StatCard
            title="Low Stock Alert"
            value={`${lowStockCount} Sets`}
            icon={<AlertCircle size={24} />}
            color="red"
          />
          <StatCard
            title="Active Orders"
            value={`${initialOrders.length}`}
            icon={<ShoppingBag size={24} />}
            color="yellow"
          />
        </div>

        <div className="bg-white rounded-[30px] md:rounded-[40px] border-b-8 border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead className="bg-slate-50/50 border-b-2 border-slate-100">
                <tr>
                  <th className="px-6 md:px-8 py-6 text-[10px] font-black uppercase text-slate-400">
                    Details
                  </th>
                  <th className="px-6 md:px-8 py-6 text-[10px] font-black uppercase text-slate-400">
                    Category
                  </th>
                  <th className="px-6 md:px-8 py-6 text-[10px] font-black uppercase text-slate-400">
                    Status & Price
                  </th>
                  <th className="px-6 md:px-8 py-6 text-[10px] font-black uppercase text-slate-400 text-right">
                    Ops
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {view === "products"
                  ? initialProducts.map((p) => (
                      <tr
                        key={p.id}
                        className="hover:bg-slate-50/30 group transition-all"
                      >
                        <td className="px-6 md:px-8 py-6">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 md:w-16 md:h-16 bg-slate-100 rounded-xl p-2 shrink-0">
                              {p.image_url ? (
                                <img
                                  src={p.image_url}
                                  className="w-full h-full object-contain"
                                  alt=""
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-slate-300">
                                  <ImageOff size={20} />
                                </div>
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="font-black text-xs md:text-sm uppercase tracking-tight text-slate-800 truncate">
                                {p.name}
                              </p>
                              <p className="text-[10px] text-slate-400 font-bold">
                                #{p.set_num}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 md:px-8 py-6">
                          <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-[9px] font-black uppercase whitespace-nowrap">
                            {p.category}
                          </span>
                        </td>
                        <td className="px-6 md:px-8 py-6">
                          <div className="flex flex-col">
                            <p
                              className={`text-xs font-black ${p.stock <= 5 ? "text-red-500" : "text-slate-700"}`}
                            >
                              QTY: {p.stock}
                            </p>
                            <p className="text-xs font-bold text-[#0055AB]">
                              {formatIDR(p.price)}
                            </p>
                          </div>
                        </td>
                        <td className="px-6 md:px-8 py-6 text-right">
                          <div className="flex justify-end gap-1">
                            <button
                              onClick={() => handleEdit(p)}
                              className="p-2 text-slate-400 hover:text-[#0055AB]"
                            >
                              <Edit3 size={16} />
                            </button>
                            <button
                              onClick={() => handleDelete(p.id, p.name)}
                              className="p-2 text-slate-400 hover:text-red-600"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  : initialOrders.map((o) => (
                      <tr
                        key={o.id}
                        className="hover:bg-slate-50/30 transition-all"
                      >
                        <td className="px-6 md:px-8 py-6">
                          <p className="font-black text-xs uppercase">
                            {o.order_id_midtrans || o.id.slice(0, 8)}
                          </p>
                          <p className="text-[9px] text-slate-400 font-bold">
                            {o.profiles?.full_name}
                          </p>
                        </td>
                        <td className="px-6 md:px-8 py-6 text-[9px] font-black uppercase text-green-600">
                          {o.payment_status}
                        </td>
                        <td className="px-6 md:px-8 py-6 font-black text-xs">
                          {formatIDR(o.total_amount)}
                        </td>
                        <td className="px-6 md:px-8 py-6 text-right">
                          <button className="text-[8px] font-black uppercase bg-slate-100 px-3 py-1.5 rounded-lg">
                            Inspect
                          </button>
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}

function SidebarContent({ userEmail, view, setView, setIsSidebarOpen }: any) {
  const handleNav = (target: any) => {
    setView(target);
    if (setIsSidebarOpen) setIsSidebarOpen(false);
  };

  return (
    <>
      <nav className="space-y-4 flex-1">
        <button
          onClick={() => handleNav("products")}
          className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-black uppercase text-[10px] tracking-wider transition-all ${
            view === "products"
              ? "bg-[#FFD500] text-black shadow-[4px_4px_0_0_#CCAA00]"
              : "text-slate-400 hover:bg-slate-50"
          }`}
        >
          <Package size={18} strokeWidth={3} /> Inventory
        </button>
        <button
          onClick={() => handleNav("orders")}
          className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-black uppercase text-[10px] tracking-wider transition-all ${
            view === "orders"
              ? "bg-[#0055AB] text-white shadow-[4px_4px_0_0_#003366]"
              : "text-slate-400 hover:bg-slate-50"
          }`}
        >
          <ShoppingBag size={18} strokeWidth={3} /> Orders
        </button>
      </nav>
      <div className="pt-8 border-t-2 border-dashed border-slate-200">
        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">
          Build Master:
        </p>
        <p className="text-xs font-bold text-[#0055AB] truncate mb-6">
          {userEmail}
        </p>
        <button
          onClick={() => signOut()}
          className="group flex items-center gap-2 text-red-600 font-black uppercase text-[10px] transition-all"
        >
          <LogOut
            size={16}
            className="group-hover:rotate-180 transition-transform duration-300"
          />{" "}
          Sign Out
        </button>
      </div>
    </>
  );
}

function StatCard({ title, value, icon, color }: any) {
  const colors: any = {
    blue: "bg-blue-50 text-[#0055AB]",
    red: "bg-red-50 text-[#D11013]",
    yellow: "bg-yellow-50 text-[#CCAA00]",
  };
  return (
    <div className="bg-white p-6 rounded-[35px] border-b-4 border-slate-200 flex items-center gap-4">
      <div
        className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${colors[color]}`}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest truncate">
          {title}
        </p>
        <p className="text-lg font-[1000] text-slate-800 truncate">{value}</p>
      </div>
    </div>
  );
}
