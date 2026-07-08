"use client";

import React, { Suspense } from "react";
import SearchPageLayout from "@/components/SearchPageLayout";

export default function SalePropertiesSearchPage() {
  return (
    <Suspense fallback={
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-zinc-200 border-t-black rounded-full animate-spin"></div>
        <p className="text-zinc-400 font-medium text-xs mt-3">Loading sale search engine...</p>
      </div>
    }>
      <SearchPageLayout mode="Sale" />
    </Suspense>
  );
}
