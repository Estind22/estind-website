import React from "react";

export default function Loading() {
  return (
    <div className="w-full">
      {/* Enhanced Hero Section (Static to match real page instantly) */}
      <div 
        className="w-full py-16 sm:py-24 pt-28 md:pt-32 mb-8 bg-[#0b0f19]"
        style={{
          background: "radial-gradient(circle at center, #1e293b 0%, #030712 100%)",
        }}
      >
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="font-bold text-4xl md:text-5xl lg:text-6xl mb-3 tracking-tight text-white">
            Read Our Blogs
          </h1>
          <p className="max-w-2xl mx-auto text-sm md:text-base text-zinc-400">
            Helpful insights and articles written by experts at Estind.
          </p>
        </div>
      </div>

      {/* Skeleton Card Grid Container */}
      <div className="max-w-7xl mx-auto px-4 pb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="bg-[#0b0f19] rounded-xl overflow-hidden border border-zinc-900 flex flex-col animate-pulse">
              {/* Image Placeholder */}
              <div className="h-48 bg-zinc-900 w-full" />

              {/* Content Placeholder */}
              <div className="p-5 flex-1 flex flex-col gap-3">
                {/* Title */}
                <div className="h-6 bg-zinc-900 rounded w-full mt-2" />
                <div className="h-6 bg-zinc-900 rounded w-3/4" />

                {/* Excerpt */}
                <div className="h-4 bg-zinc-900 rounded w-full mt-2" />
                <div className="h-4 bg-zinc-900 rounded w-5/6" />

                {/* Bottom Row */}
                <div className="mt-4 pt-4 border-t border-zinc-900 flex items-center justify-between w-full">
                  <div className="h-4 bg-zinc-900 rounded w-24" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
