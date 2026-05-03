// src/app/product/[id]/loading.tsx
import { Package } from "lucide-react";

export default function ProductDetailSkeleton() {
  return (
    <div className="min-h-screen bg-[#F2F4F7] p-4 md:p-10">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 bg-white p-8 rounded-[40px] border-b-8 border-slate-200">
        {/* Skeleton Gambar */}
        <div className="bg-slate-50 rounded-3xl p-8 flex items-center justify-center animate-pulse min-h-[400px]">
          <div className="w-48 h-48 bg-slate-200 rounded-full" />
        </div>

        {/* Skeleton Info */}
        <div className="flex flex-col justify-center space-y-6">
          <div className="space-y-3">
            <div className="h-4 w-24 bg-slate-200 rounded animate-pulse" />
            <div className="h-12 w-full bg-slate-200 rounded-xl animate-pulse" />
            <div className="h-12 w-3/4 bg-slate-200 rounded-xl animate-pulse" />
          </div>

          <div className="flex items-center gap-4">
            <div className="h-10 w-40 bg-slate-200 rounded-lg animate-pulse" />
            <div className="h-6 w-24 bg-slate-200 rounded-full animate-pulse" />
          </div>

          <div className="space-y-2">
            <div className="h-4 w-full bg-slate-100 rounded animate-pulse" />
            <div className="h-4 w-full bg-slate-100 rounded animate-pulse" />
            <div className="h-4 w-2/3 bg-slate-100 rounded animate-pulse" />
          </div>

          <div className="h-16 w-full bg-slate-200 rounded-2xl animate-pulse shadow-[6px_6px_0_0_#E2E8F0]" />
        </div>
      </div>
    </div>
  );
}
