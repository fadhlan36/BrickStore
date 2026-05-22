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
  ExternalLink,
  Search,
  Filter,
} from "lucide-react";
import { signOut } from "../auth/action";
import { useState, useEffect, useMemo } from "react";
import { deleteProduct } from "./actions";
import ProductModal from "@/components/admin/ProductModal";
import OrderModal from "@/components/admin/OrderModal";
import { createClient } from "@/lib/supabase/client";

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
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [products, setProducts] = useState<any[]>(initialProducts);
  const [orders, setOrders] = useState<any[]>(initialOrders);

  // Filter states
  const [orderSearch, setOrderSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterPayment, setFilterPayment] = useState("all");

  useEffect(() => {
    const supabase = createClient();

    const productChannel = supabase
      .channel("realtime-products")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "products" },
        (payload) => {
          if (payload.eventType === "UPDATE") {
            setProducts((prev) =>
              prev.map((p) =>
                p.id === payload.new.id ? { ...p, ...payload.new } : p,
              ),
            );
          } else if (payload.eventType === "INSERT") {
            setProducts((prev) => [payload.new, ...prev]);
          } else if (payload.eventType === "DELETE") {
            setProducts((prev) => prev.filter((p) => p.id !== payload.old.id));
          }
        },
      )
      .subscribe();

    const orderChannel = supabase
      .channel("realtime-orders")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders" },
        async (payload) => {
          if (payload.eventType === "INSERT") {
            const { data } = await supabase
              .from("orders")
              .select("*, profiles(full_name, email)")
              .eq("id", payload.new.id)
              .single();
            if (data) setOrders((prev) => [data, ...prev]);
          } else if (payload.eventType === "UPDATE") {
            setOrders((prev) =>
              prev.map((o) =>
                o.id === payload.new.id ? { ...o, ...payload.new } : o,
              ),
            );
          }
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(productChannel);
      supabase.removeChannel(orderChannel);
    };
  }, []);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchesSearch =
        orderSearch === "" ||
        o.order_id_midtrans
          ?.toLowerCase()
          .includes(orderSearch.toLowerCase()) ||
        o.profiles?.full_name
          ?.toLowerCase()
          .includes(orderSearch.toLowerCase()) ||
        o.profiles?.email?.toLowerCase().includes(orderSearch.toLowerCase());

      const matchesStatus = filterStatus === "all" || o.status === filterStatus;

      const matchesPayment =
        filterPayment === "all" || o.payment_status === filterPayment;

      return matchesSearch && matchesStatus && matchesPayment;
    });
  }, [orders, orderSearch, filterStatus, filterPayment]);

  const handleEdit = (product: any) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const handleInspectOrder = (order: any) => {
    setSelectedOrder(order);
    setIsOrderModalOpen(true);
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

  const totalRevenue = orders
    .filter((o) => o.payment_status === "paid")
    .reduce((acc, curr) => acc + (Number(curr.total_amount) || 0), 0);

  const lowStockCount = products.filter((p) => p.stock <= 5).length;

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

      <AnimatePresence>
        {isOrderModalOpen && (
          <OrderModal
            order={selectedOrder}
            onClose={() => setIsOrderModalOpen(false)}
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

      {/* DESKTOP SIDEBAR */}
      <aside className="hidden md:flex sticky top-0 h-screen w-72 bg-white border-r-4 border-[#E5E7EB] p-8 flex-col shrink-0">
        <div className="flex items-center gap-3 mb-12">
          <div className="w-10 h-10 bg-[#D11013] rounded-lg shadow-[3px_3px_0_0_#A80D0F]" />
          <span className="font-[1000] text-xl italic uppercase tracking-tighter">
            ADMIN<span className="text-[#D11013]">HUB</span>
          </span>
        </div>
        <SidebarContent userEmail={userEmail} view={view} setView={setView} />
      </aside>

      {/* MAIN CONTENT */}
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

        {/* STAT CARDS */}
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
            title="Total Orders"
            value={`${orders.length}`}
            icon={<ShoppingBag size={24} />}
            color="yellow"
          />
        </div>

        {/* FILTER BAR — hanya tampil di orders view */}
        {view === "orders" && (
          <div className="bg-white rounded-[24px] border-b-4 border-slate-200 p-4 md:p-5 mb-4 flex flex-col md:flex-row gap-3">
            {/* SEARCH */}
            <div className="relative flex-1">
              <Search
                size={15}
                strokeWidth={3}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                placeholder="Search order ID or customer..."
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs font-bold text-slate-700 placeholder:text-slate-300 focus:outline-none focus:border-[#0055AB] transition-all"
              />
            </div>

            {/* ORDER STATUS FILTER */}
            <div className="relative">
              <Filter
                size={13}
                strokeWidth={3}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="appearance-none bg-slate-50 border-2 border-slate-200 rounded-xl pl-8 pr-8 py-2.5 text-[10px] font-black uppercase text-slate-700 focus:outline-none focus:border-[#0055AB] transition-all cursor-pointer"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            {/* PAYMENT STATUS FILTER */}
            <div className="relative">
              <select
                value={filterPayment}
                onChange={(e) => setFilterPayment(e.target.value)}
                className="appearance-none bg-slate-50 border-2 border-slate-200 rounded-xl px-4 py-2.5 text-[10px] font-black uppercase text-slate-700 focus:outline-none focus:border-[#0055AB] transition-all cursor-pointer"
              >
                <option value="all">All Payment</option>
                <option value="unpaid">Unpaid</option>
                <option value="paid">Paid</option>
                <option value="failed">Failed</option>
              </select>
            </div>

            {/* RESET FILTER */}
            {(orderSearch ||
              filterStatus !== "all" ||
              filterPayment !== "all") && (
              <button
                onClick={() => {
                  setOrderSearch("");
                  setFilterStatus("all");
                  setFilterPayment("all");
                }}
                className="px-4 py-2.5 bg-red-50 text-red-500 border-2 border-red-100 rounded-xl text-[10px] font-black uppercase hover:bg-red-100 transition-all whitespace-nowrap"
              >
                Reset
              </button>
            )}
          </div>
        )}

        {/* RESULT COUNT — orders view */}
        {view === "orders" && (
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">
            Showing {filteredOrders.length} of {orders.length} orders
          </p>
        )}

        {/* TABLE */}
        <div className="bg-white rounded-[30px] md:rounded-[40px] border-b-8 border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead className="bg-slate-50/50 border-b-2 border-slate-100">
                <tr>
                  <th className="px-6 md:px-8 py-6 text-[10px] font-black uppercase text-slate-400">
                    {view === "products" ? "Details" : "Order ID & Date"}
                  </th>
                  <th className="px-6 md:px-8 py-6 text-[10px] font-black uppercase text-slate-400">
                    {view === "products" ? "Category" : "Customer"}
                  </th>
                  <th className="px-6 md:px-8 py-6 text-[10px] font-black uppercase text-slate-400">
                    {view === "products" ? "Status & Price" : "Payment & Total"}
                  </th>
                  <th className="px-6 md:px-8 py-6 text-[10px] font-black uppercase text-slate-400 text-right">
                    Ops
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {view === "products" ? (
                  products.map((p) => (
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
                        <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-[9px] font-black uppercase">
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
                ) : filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-8 py-16 text-center">
                      <ShoppingBag
                        size={32}
                        className="text-slate-200 mx-auto mb-3"
                        strokeWidth={1.5}
                      />
                      <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
                        No orders found
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((o) => (
                    <tr
                      key={o.id}
                      className="hover:bg-slate-50/30 transition-all"
                    >
                      <td className="px-6 md:px-8 py-6">
                        <div className="flex flex-col">
                          <p className="font-black text-xs uppercase text-slate-800">
                            {o.order_id_midtrans || o.id.slice(0, 8)}
                          </p>
                          <p className="text-[10px] text-slate-400 font-bold">
                            {new Date(o.created_at).toLocaleDateString(
                              "id-ID",
                              {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              },
                            )}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 md:px-8 py-6">
                        <div className="flex flex-col">
                          <p className="text-xs font-black text-slate-700 uppercase">
                            {o.profiles?.full_name || "Unknown User"}
                          </p>
                          <p className="text-[9px] text-slate-400 font-bold">
                            {o.profiles?.email || "No Email"}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 md:px-8 py-6">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span
                              className={`w-fit px-3 py-1 rounded-full text-[9px] font-black uppercase ${
                                o.payment_status === "paid"
                                  ? "bg-green-100 text-green-600"
                                  : o.payment_status === "failed"
                                    ? "bg-red-100 text-red-600"
                                    : "bg-yellow-100 text-yellow-600"
                              }`}
                            >
                              {o.payment_status}
                            </span>
                            <span
                              className={`w-fit px-3 py-1 rounded-full text-[9px] font-black uppercase ${
                                o.status === "delivered"
                                  ? "bg-green-100 text-green-600"
                                  : o.status === "shipped"
                                    ? "bg-indigo-100 text-indigo-600"
                                    : o.status === "processing"
                                      ? "bg-blue-100 text-blue-600"
                                      : o.status === "cancelled"
                                        ? "bg-red-100 text-red-600"
                                        : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {o.status}
                            </span>
                          </div>
                          <p className="text-xs font-bold text-[#0055AB]">
                            {formatIDR(o.total_amount)}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 md:px-8 py-6 text-right">
                        <button
                          onClick={() => handleInspectOrder(o)}
                          className="text-[9px] font-black uppercase bg-white border-2 border-slate-200 px-4 py-2 rounded-xl hover:bg-[#FFD500] hover:border-[#CCAA00] hover:shadow-[3px_3px_0_0_#CCAA00] transition-all shadow-[3px_3px_0_0_#E2E8F0] active:shadow-none active:translate-y-0.5 flex items-center gap-2 ml-auto"
                        >
                          Inspect <ExternalLink size={12} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* MOBILE SIDEBAR OVERLAY */}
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
          className="group flex items-center gap-2 text-red-600 font-black uppercase text-[10px]"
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
