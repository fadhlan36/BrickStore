import { create } from "zustand";
import { createClient } from "../lib/supabase"; // Pastikan path ini benar (biasanya ../lib/supabase/client)

interface CartItem {
    id: string;
    product_id: string;
    quantity: number;
    name: string;
    price: number;
    image_url: string;
}

interface CartState {
    items: CartItem[];
    isLoading: boolean;
    fetchCart: (userId: string) => Promise<void>;
    addItem: (userId: string, product: any) => Promise<void>;
    updateQty: (itemId: string, quantity: number) => Promise<void>;
    removeItem: (itemId: string) => Promise<void>;
    clearCart: (userId?: string) => Promise<void>; // Tambahkan ini
    totalPrice: () => number;
    totalItems: () => number;
}

const supabase = createClient();

export const useCartStore = create<CartState>((set, get) => ({
    items: [],
    isLoading: false,

    fetchCart: async (userId) => {
        if (!userId) return;
        set({ isLoading: true });

        const { data, error } = await supabase
            .from("cart_items")
            .select(`
        id, 
        product_id, 
        quantity, 
        products(name, price, image_url)
      `)
            .eq("user_id", userId);

        if (data && !error) {
            const formattedItems = data.map((item: any) => {
                const prod = Array.isArray(item.products) ? item.products[0] : item.products;
                return {
                    id: item.id,
                    product_id: item.product_id,
                    quantity: item.quantity,
                    name: prod?.name || "Unknown Product",
                    price: prod?.price || 0,
                    image_url: prod?.image_url || "",
                };
            });
            set({ items: formattedItems });
        }
        set({ isLoading: false });
    },

    addItem: async (userId, product) => {
        const currentItems = get().items;
        const existingItem = currentItems.find((i) => i.product_id === product.id);

        if (existingItem) {
            await get().updateQty(existingItem.id, existingItem.quantity + 1);
        } else {
            const { data, error } = await supabase
                .from("cart_items")
                .insert([{ user_id: userId, product_id: product.id, quantity: 1 }])
                .select(`id, product_id, quantity, products(name, price, image_url)`)
                .single();

            if (data && !error) {
                const prod = Array.isArray(data.products) ? data.products[0] : data.products;
                const newItem: CartItem = {
                    id: data.id,
                    product_id: data.product_id,
                    quantity: data.quantity,
                    name: prod?.name || product.name,
                    price: prod?.price || product.price,
                    image_url: prod?.image_url || product.image_url,
                };
                set({ items: [...get().items, newItem] });
            }
        }
    },

    updateQty: async (itemId, quantity) => {
        if (quantity < 1) return;
        const previousItems = get().items;
        set({
            items: previousItems.map((i) => (i.id === itemId ? { ...i, quantity } : i)),
        });

        const { error } = await supabase.from("cart_items").update({ quantity }).eq("id", itemId);
        if (error) set({ items: previousItems });
    },

    removeItem: async (itemId) => {
        const previousItems = get().items;
        set({ items: previousItems.filter((i) => i.id !== itemId) });

        const { error } = await supabase.from("cart_items").delete().eq("id", itemId);
        if (error) set({ items: previousItems });
    },

    // FUNGSI BARU: Untuk mengosongkan keranjang
    clearCart: async (userId) => {
        // 1. Kosongkan state di UI agar cepat (Optimistic Update)
        set({ items: [] });

        // 2. Jika ada userId, hapus semua data cart_items milik user tersebut di Supabase
        if (userId) {
            const { error } = await supabase
                .from("cart_items")
                .delete()
                .eq("user_id", userId);

            if (error) {
                console.error("Gagal menghapus keranjang di database:", error.message);
            }
        }
    },

    totalPrice: () => get().items.reduce((acc, item) => acc + item.price * item.quantity, 0),
    totalItems: () => get().items.reduce((acc, item) => acc + item.quantity, 0),
}));