import React from "react";

export default function Loading() {
  return (
    <div className="bg-gray-50/40 min-h-screen pb-20 animate-pulse">
      
      {/* Breadcrumbs Navigation Skeleton */}
      <div className="bg-white border-b border-gray-100 py-3.5">
        <div className="max-w-6xl mx-auto px-4 flex gap-2">
          <div className="w-12 h-4 bg-gray-200 rounded"></div>
          <div className="w-3 h-4 bg-gray-200 rounded"></div>
          <div className="w-40 h-4 bg-gray-200 rounded"></div>
          <div className="w-3 h-4 bg-gray-200 rounded"></div>
          <div className="w-20 h-4 bg-gray-200 rounded"></div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 mt-8">
        
        {/* Header segment Skeleton */}
        <div className="mb-6 space-y-2">
          <div className="w-32 h-4 bg-gray-200 rounded"></div>
          <div className="w-2/3 h-8 bg-gray-200 rounded"></div>
          <div className="w-24 h-3 bg-gray-200 rounded"></div>
        </div>

        {/* Grid Layout Container Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* Left Main Details Column Skeleton */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Image Slider / Static Hero placeholder */}
            <div className="bg-gray-200 rounded-xl h-[300px] sm:h-[450px]"></div>

            {/* Description details card placeholder */}
            <div className="bg-white p-6 rounded-xl border border-gray-200/80 space-y-3">
              <div className="w-36 h-5 bg-gray-200 rounded"></div>
              <div className="w-full h-4 bg-gray-200 rounded"></div>
              <div className="w-full h-4 bg-gray-200 rounded"></div>
              <div className="w-5/6 h-4 bg-gray-200 rounded"></div>
            </div>

            {/* Specifications Matrix Grid placeholder */}
            <div className="bg-white p-6 rounded-xl border border-gray-200/80 space-y-4">
              <div className="w-44 h-5 bg-gray-200 rounded"></div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="space-y-2">
                    <div className="w-20 h-3 bg-gray-200 rounded"></div>
                    <div className="w-24 h-4 bg-gray-200 rounded"></div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Right Action Sidebar Column Skeleton */}
          <div className="space-y-4">
            
            {/* Price Box placeholder */}
            <div className="bg-white p-6 rounded-xl border border-gray-200/80 space-y-6">
              <div className="w-48 h-10 bg-gray-200 rounded"></div>

              <div className="space-y-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="flex justify-between">
                    <div className="w-24 h-4 bg-gray-200 rounded"></div>
                    <div className="w-20 h-4 bg-gray-200 rounded"></div>
                  </div>
                ))}
              </div>

              {/* Action Buttons placeholders */}
              <div className="pt-2 space-y-3">
                <div className="w-full h-12 bg-gray-200 rounded-lg"></div>
                <div className="w-full h-12 bg-gray-200 rounded-lg"></div>
              </div>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
