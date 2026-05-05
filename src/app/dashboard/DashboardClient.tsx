"use client";

import { motion, Variants, AnimatePresence } from "framer-motion";
import {
  ShoppingCart,
  PackageSearch,
  LogOut,
  Search,
  Flame,
  Heart,
  ChevronRight,
  Menu,
  X,
  Trash2,
  Plus,
  Minus,
  Loader2,
  User,
  MapPin,
  History,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { signOut } from "../auth/action";
import { useState, useMemo, useEffect } from "react";
import { useCartStore } from "@/store/UseCartStore";
import { createClient } from "@/lib/supabase/client";

// --- Animations ---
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

// --- Interfaces ---
interface Product {
  id: string | number;
  name: string;
  price: number;
  stock: number;
  image_url?: string;
  category?: string;
  is_active?: boolean;
}

interface DashboardClientProps {
  initialProducts: Product[];
  userEmail?: string;
  userId: string;
}

// --- Helpers ---
const formatIDR = (amount: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
};

export default function DashboardClient({
  initialProducts,
  userEmail,
  userId,
}: DashboardClientProps) {
  const router = useRouter();
  const [hasMounted, setHasMounted] = useState(false);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [addingToCartId, setAddingToCartId] = useState<string | number | null>(
    null,
  );

  // Zustand Store
  const items = useCartStore((state) => state.items);
  const fetchCart = useCartStore((state) => state.fetchCart);
  const addItem = useCartStore((state) => state.addItem);
  const updateQty = useCartStore((state) => state.updateQty);
  const removeItem = useCartStore((state) => state.removeItem);

  const totalPrice = useCartStore((state) => state.totalPrice());
  const totalItems = useCartStore((state) => state.totalItems());

  useEffect(() => {
    setHasMounted(true);
    if (userId) fetchCart(userId);

    const supabase = createClient();
    const channel = supabase
      .channel("realtime-products-user")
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
            if (payload.new.is_active) {
              setProducts((prev) => [payload.new as Product, ...prev]);
            }
          } else if (payload.eventType === "DELETE") {
            setProducts((prev) => prev.filter((p) => p.id !== payload.old.id));
          }
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, fetchCart]);

  const handleLogout = async () => {
    await signOut();
  };

  const handleAddToCart = async (product: Product) => {
    if (product.stock === 0) return;
    setAddingToCartId(product.id);
    try {
      await addItem(userId, product);
    } finally {
      setAddingToCartId(null);
    }
  };

  const goToCheckoutPage = () => {
    if (items.length === 0) return;
    setIsCartOpen(false);
    router.push("/checkout");
  };

  const categories = [
    "All",
    "Architecture",
    "Technic",
    "Star Wars",
    "Classic",
    "Ninjago",
    "Ideas",
    "Lego Collection",
  ];

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch = product.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      const matchesCategory =
        selectedCategory === "All" || product.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [products, searchQuery, selectedCategory]);

  return (
    <main className="min-h-screen bg-[#F2F4F7] font-sans relative">
      {/* Background Pattern */}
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
          <Link
            href="/dashboard"
            className="flex items-center gap-2 md:gap-3 shrink-0"
          >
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

          {/* Search Bar Desktop */}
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
            <div className="hidden xl:flex flex-col items-end mr-2">
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                Master Builder
              </span>
              <span className="text-xs font-black text-[#0055AB] lowercase">
                {userEmail}
              </span>
            </div>

            {/* MY ORDERS BUTTON */}
            <Link
              href="/orders"
              className="hidden lg:flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-slate-200 hover:border-[#0055AB] hover:bg-blue-50 transition-all text-slate-600 hover:text-[#0055AB]"
            >
              <History size={18} strokeWidth={3} />
              <span className="text-[10px] font-black uppercase tracking-widest">
                My Orders
              </span>
            </Link>

            {/* CART BUTTON */}
            <motion.button
              whileHover={{ y: -2 }}
              onClick={() => setIsCartOpen(true)}
              className="bg-[#0055AB] text-white px-3 md:px-6 py-2.5 md:py-3 rounded-xl shadow-[4px_4px_0_0_#003366] flex items-center gap-2 border-2 border-white/10 relative"
            >
              <ShoppingCart className="w-5 h-5 md:w-6 md:h-6" strokeWidth={3} />
              <div className="flex flex-col items-start leading-none hidden xs:flex text-left">
                <span className="text-[8px] font-black uppercase opacity-70">
                  Bag ({hasMounted ? totalItems : 0})
                </span>
                <span className="text-xs font-black italic">
                  {hasMounted ? formatIDR(totalPrice) : "Rp 0"}
                </span>
              </div>
              {hasMounted && totalItems > 0 && (
                <span className="absolute -top-2 -right-2 bg-[#FFD500] text-black text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-[#0055AB]">
                  {totalItems}
                </span>
              )}
            </motion.button>

            {/* MOBILE ORDERS LINK */}
            <Link
              href="/orders"
              className="lg:hidden p-2 text-slate-600 hover:text-[#0055AB] transition-colors"
            >
              <History size={22} strokeWidth={2.5} />
            </Link>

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

      {/* SHOPPING CART SIDEBAR */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="fixed inset-0 bg-black/60 z-[100]"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              className="fixed inset-y-0 right-0 w-full max-w-md bg-white z-[110] flex flex-col shadow-2xl"
            >
              <div className="p-6 border-b-4 border-slate-100 flex justify-between items-center bg-white">
                <div>
                  <h2 className="text-xl font-[1000] uppercase italic tracking-tighter">
                    Your <span className="text-[#0055AB]">Bag</span>
                  </h2>
                </div>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {!hasMounted || items.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-40">
                    <ShoppingCart size={64} strokeWidth={1} />
                    <p className="font-black uppercase text-xs tracking-widest">
                      Your bag is empty
                    </p>
                  </div>
                ) : (
                  items.map((item) => (
                    <div key={item.id} className="flex gap-4 group">
                      <div className="w-20 h-20 bg-slate-100 rounded-2xl p-2 shrink-0 relative overflow-hidden">
                        {item.image_url && (
                          <Image
                            src={item.image_url}
                            alt={item.name}
                            fill
                            className="object-contain p-2"
                          />
                        )}
                      </div>
                      <div className="flex-1">
                        <h4 className="text-xs font-black uppercase italic leading-tight mb-1 line-clamp-1">
                          {item.name}
                        </h4>
                        <p className="text-[#0055AB] font-[1000] italic text-sm mb-3">
                          {formatIDR(item.price)}
                        </p>
                        <div className="flex items-center gap-3">
                          <div className="flex items-center bg-slate-100 rounded-lg p-1 border border-slate-200">
                            <button
                              onClick={() =>
                                updateQty(item.id, item.quantity - 1)
                              }
                              className="p-1 hover:bg-white rounded-md transition-colors disabled:opacity-30"
                              disabled={item.quantity <= 1}
                            >
                              <Minus size={12} strokeWidth={3} />
                            </button>
                            <span className="px-3 text-xs font-black">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() =>
                                updateQty(item.id, item.quantity + 1)
                              }
                              className="p-1 hover:bg-white rounded-md transition-colors"
                            >
                              <Plus size={12} strokeWidth={3} />
                            </button>
                          </div>
                          <button
                            onClick={() => removeItem(item.id)}
                            className="text-slate-300 hover:text-red-500 transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {hasMounted && items.length > 0 && (
                <div className="p-6 bg-slate-50 border-t-4 border-slate-100 space-y-4">
                  <div className="flex justify-between items-end">
                    <span className="text-[10px] font-black uppercase text-slate-400">
                      Total Amount
                    </span>
                    <span className="text-2xl font-[1000] italic text-[#0055AB] tracking-tighter">
                      {formatIDR(totalPrice)}
                    </span>
                  </div>
                  <button
                    onClick={goToCheckoutPage}
                    className="w-full bg-[#D11013] text-white py-4 rounded-2xl font-[1000] uppercase italic tracking-tighter shadow-[0_6px_0_0_#A80D0F] active:translate-y-1 active:shadow-none transition-all flex items-center justify-center gap-3"
                  >
                    Go to Shipping <MapPin size={20} />
                  </button>
                </div>
              )}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* MAIN CONTENT */}
      <div className="max-w-[1400px] mx-auto px-3 md:px-6 py-6 md:py-8 relative z-10">
        <section className="mb-8 md:mb-12 grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
          <div className="lg:col-span-2 bg-[#0055AB] rounded-[30px] md:rounded-[40px] p-6 md:p-10 relative overflow-hidden flex flex-col justify-center min-h-[220px] md:min-h-[350px] shadow-[6px_6px_0_0_rgba(0,85,171,0.15)]">
            <h1 className="text-2xl md:text-5xl font-[1000] text-white italic uppercase tracking-tighter mb-4 z-10 leading-none">
              REBUILD THE <br /> <span className="text-[#FFD500]">WORLD</span>
            </h1>
            <p className="text-white/80 font-bold max-w-sm mb-6 z-10 text-[10px] md:text-base">
              Ready to complete your collection, Master Builder?
            </p>
          </div>
          <div className="bg-[#D11013] rounded-[30px] md:rounded-[40px] p-6 md:p-8 flex flex-col justify-end shadow-[6px_6px_0_0_rgba(209,16,19,0.15)] relative overflow-hidden min-h-[180px]">
            <Flame className="absolute top-4 right-4 md:top-8 md:right-8 text-white/20 w-16 h-16 md:w-28 md:h-28" />
            <h2 className="text-xl md:text-3xl font-[1000] text-white italic uppercase leading-none mb-2">
              Hard to Find
            </h2>
          </div>
        </section>

        {/* Categories & Products */}
        <div className="flex flex-col lg:flex-row gap-8">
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
          </aside>

          <div className="flex-1">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl md:text-3xl font-[1000] uppercase italic tracking-tighter">
                {selectedCategory === "All" ? "Latest" : selectedCategory}{" "}
                <span className="text-[#D11013]">Sets</span>
              </h2>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-[40px] border-b-8 border-slate-200">
                <PackageSearch className="mx-auto mb-4 text-slate-200 w-16 h-16 md:w-20 md:h-20" />
                <p className="text-slate-400 font-black uppercase tracking-widest text-xs">
                  No sets found for "{searchQuery}"
                </p>
              </div>
            ) : (
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-2 xl:grid-cols-3 gap-3 md:gap-8"
              >
                {filteredProducts.map((product) => (
                  <motion.div
                    key={product.id}
                    variants={fadeInUp}
                    whileHover={{ y: -5 }}
                    className="group bg-white rounded-[25px] md:rounded-[40px] p-3 md:p-6 shadow-sm border-b-4 md:border-b-8 border-slate-200 flex flex-col relative overflow-hidden"
                  >
                    {/* OUT OF STOCK OVERLAY */}
                    {product.stock === 0 && (
                      <div className="absolute inset-0 bg-white/70 z-10 rounded-[25px] md:rounded-[40px] flex items-center justify-center">
                        <span className="bg-slate-800 text-white text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-full rotate-[-8deg] shadow-lg">
                          Out of Stock
                        </span>
                      </div>
                    )}

                    <Link href={`/product/${product.id}`} className="block">
                      <div className="aspect-square bg-[#F8F9FB] rounded-[18px] md:rounded-[30px] overflow-hidden mb-3 md:mb-6 flex items-center justify-center p-3 md:p-8 relative">
                        {product.image_url && (
                          <Image
                            src={product.image_url}
                            alt={product.name}
                            fill
                            className="object-contain group-hover:scale-110 transition-transform duration-500 p-4"
                          />
                        )}
                      </div>
                    </Link>

                    <div className="flex-1 flex flex-col">
                      <Link href={`/product/${product.id}`}>
                        <h3 className="font-[1000] text-[10px] md:text-lg uppercase italic mb-2 md:mb-4 leading-tight line-clamp-2 min-h-[1.5rem] md:min-h-[3rem] tracking-tight group-hover:text-[#D11013] transition-colors">
                          {product.name}
                        </h3>
                      </Link>

                      <div className="mt-auto pt-3 md:pt-6 border-t border-dashed border-slate-100 flex flex-col xs:flex-row items-start xs:items-center justify-between gap-2">
                        <div>
                          <p className="font-[1000] text-xs md:text-xl italic text-[#0055AB] tracking-tighter leading-none">
                            {formatIDR(product.price)}
                          </p>
                          {/* STOCK BADGE */}
                          <div className="mt-1">
                            {product.stock === 0 ? (
                              <span className="text-[9px] font-black uppercase tracking-wide text-red-500 bg-red-50 px-2 py-0.5 rounded-full border border-red-100">
                                Out of Stock
                              </span>
                            ) : product.stock <= 5 ? (
                              <span className="text-[9px] font-black uppercase tracking-wide text-orange-500 bg-orange-50 px-2 py-0.5 rounded-full border border-orange-100">
                                ⚡ Only {product.stock} left
                              </span>
                            ) : (
                              <span className="text-[9px] font-black uppercase tracking-wide text-green-600 bg-green-50 px-2 py-0.5 rounded-full border border-green-100">
                                ✓ In Stock
                              </span>
                            )}
                          </div>
                        </div>

                        <motion.button
                          whileTap={{ scale: 0.9 }}
                          disabled={
                            addingToCartId === product.id || product.stock === 0
                          }
                          onClick={() => handleAddToCart(product)}
                          className="bg-[#D11013] text-white p-2 md:p-3.5 rounded-xl md:rounded-2xl shadow-[3px_3px_0_0_#A80D0F] md:shadow-[5px_5px_0_0_#A80D0F] hover:translate-y-0.5 transition-all flex items-center justify-center border border-white/10 w-full xs:w-auto disabled:opacity-40 disabled:shadow-none disabled:cursor-not-allowed disabled:translate-y-0"
                        >
                          {addingToCartId === product.id ? (
                            <Loader2 className="w-3.5 h-3.5 md:w-5 md:h-5 animate-spin" />
                          ) : (
                            <ShoppingCart
                              className="w-3.5 h-3.5 md:w-5 md:h-5"
                              strokeWidth={3}
                            />
                          )}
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
