"use client";

import { useState, useRef, useEffect } from "react";
import { upsertProduct } from "@/app/dashboard/actions";
import { X, UploadCloud } from "lucide-react";

export default function ProductModal({
  product,
  onClose,
}: {
  product?: any;
  onClose: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<string | null>(
    product?.image_url || null,
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Cleanup object URL untuk mencegah memory leak
  useEffect(() => {
    return () => {
      if (preview && preview.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const objectUrl = URL.createObjectURL(file);
      setPreview(objectUrl);
    }
  };

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData(e.currentTarget);

      // Pastikan file dari ref masuk ke formData
      if (fileInputRef.current?.files?.[0]) {
        formData.set("image", fileInputRef.current.files[0]);
      }

      await upsertProduct(formData);
      onClose();
    } catch (error) {
      alert(error instanceof Error ? error.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-2xl rounded-[40px] shadow-2xl overflow-hidden border-b-8 border-slate-200">
        <div className="p-8 border-b-2 border-slate-100 flex justify-between items-center bg-slate-50">
          <h2 className="text-2xl font-[1000] uppercase italic tracking-tighter">
            {product ? "Edit Brick Set" : "Add New Set"}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white rounded-full transition-colors"
          >
            <X />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-8 grid grid-cols-2 gap-6 max-h-[80vh] overflow-y-auto"
        >
          {/* Hidden Fields sesuai kolom DB */}
          {product?.id && <input type="hidden" name="id" value={product.id} />}
          <input
            type="hidden"
            name="current_image_url"
            value={product?.image_url || ""}
          />

          {/* Name (text) */}
          <div className="col-span-2 space-y-2">
            <label className="text-[10px] font-black uppercase text-slate-400 ml-2">
              Product Name
            </label>
            <input
              name="name"
              defaultValue={product?.name}
              required
              className="w-full px-6 py-4 rounded-2xl bg-slate-100 border-2 border-transparent focus:border-[#FFD500] outline-none font-bold"
            />
          </div>

          {/* Set Num (text) */}
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-slate-400 ml-2">
              Set Number
            </label>
            <input
              name="set_num"
              defaultValue={product?.set_num}
              required
              className="w-full px-6 py-4 rounded-2xl bg-slate-100 border-2 border-transparent focus:border-[#FFD500] outline-none font-bold"
            />
          </div>

          {/* Category */}
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-slate-400 ml-2">
              Category
            </label>
            <select
              name="category"
              defaultValue={product?.category || "Others"}
              className="w-full px-6 py-4 rounded-2xl bg-slate-100 border-2 border-transparent focus:border-[#FFD500] outline-none font-bold appearance-none"
            >
              <option value="Superheroes">Superheroes</option>
              <option value="Star Wars">Star Wars</option>
              <option value="Ninjago">Ninjago</option>
              <option value="Technic">Technic</option>
              <option value="City">City</option>
              <option value="Classic">Classic</option>
              <option value="Others">Others</option>
            </select>
          </div>

          {/* Price (bigint) */}
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-slate-400 ml-2">
              Price (IDR)
            </label>
            <input
              type="number"
              name="price"
              defaultValue={product?.price}
              required
              className="w-full px-6 py-4 rounded-2xl bg-slate-100 border-2 border-transparent focus:border-[#FFD500] outline-none font-bold"
            />
          </div>

          {/* Stock (integer) */}
          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase text-slate-400 ml-2">
              Stock
            </label>
            <input
              type="number"
              name="stock"
              defaultValue={product?.stock}
              required
              className="w-full px-6 py-4 rounded-2xl bg-slate-100 border-2 border-transparent focus:border-[#FFD500] outline-none font-bold"
            />
          </div>

          {/* Description (text) */}
          <div className="col-span-2 space-y-2">
            <label className="text-[10px] font-black uppercase text-slate-400 ml-2">
              Description
            </label>
            <textarea
              name="description"
              defaultValue={product?.description}
              rows={3}
              className="w-full px-6 py-4 rounded-2xl bg-slate-100 border-2 border-transparent focus:border-[#FFD500] outline-none font-bold resize-none"
            />
          </div>

          {/* Image Upload Area */}
          <div className="col-span-2 space-y-2">
            <label className="text-[10px] font-black uppercase text-slate-400 ml-2">
              Product Image
            </label>
            <div
              onClick={() => fileInputRef.current?.click()}
              className="relative w-full min-h-[160px] border-4 border-dashed border-slate-200 rounded-[30px] flex flex-col items-center justify-center hover:border-[#0055AB] hover:bg-blue-50/50 cursor-pointer transition-all overflow-hidden"
            >
              {preview ? (
                <div className="p-4 flex flex-col items-center">
                  <img
                    src={preview}
                    className="max-h-[120px] object-contain rounded-lg"
                    alt="Preview"
                  />
                  <p className="mt-2 text-[9px] font-black text-[#0055AB] uppercase">
                    Click to change
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <UploadCloud className="text-slate-300 mb-2" size={32} />
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    Upload Image
                  </p>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                name="image"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </div>
          </div>

          <button
            disabled={loading}
            type="submit"
            className="col-span-2 mt-4 bg-[#0055AB] text-white py-5 rounded-2xl font-[1000] uppercase italic shadow-[6px_6px_0_0_#003366] active:translate-y-1 active:shadow-none transition-all disabled:opacity-50"
          >
            {loading ? "Saving..." : "Confirm & Save"}
          </button>
        </form>
      </div>
    </div>
  );
}
