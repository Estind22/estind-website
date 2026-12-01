"use client";

import React from "react";
import Link from "next/link";
import { useLocation } from "@/components/LocationContext";
import { buildProgrammaticSearchPath } from "@/lib/searchSeo";

export default function LocalitiesGroup({ group }) {
  const { selectedCity } = useLocation();
  const localities = (Array.isArray(group.localities) ? group.localities : []).filter(
    (l) => l.active !== false
  );

  // Helper to determine text brightness color depending on hex background brightness
  const getContrastTheme = (hexColor) => {
    if (!hexColor) return { isDarkBg: false, title: "text-slate-900", desc: "text-slate-500", cardBg: "bg-[#f8fafc]", cardTitle: "text-slate-900" };

    const cleanHex = hexColor.replace("#", "");
    if (cleanHex.length !== 6) {
      return { isDarkBg: false, title: "text-slate-900", desc: "text-slate-500", cardBg: "bg-[#f8fafc]", cardTitle: "text-slate-900" };
    }

    const r = parseInt(cleanHex.substring(0, 2), 16);
    const g = parseInt(cleanHex.substring(2, 4), 16);
    const b = parseInt(cleanHex.substring(4, 6), 16);
    const yiq = (r * 299 + g * 587 + b * 114) / 1000;

    const isDarkBg = yiq < 128;
    return {
      isDarkBg,
      title: isDarkBg ? "text-white" : "text-slate-900",
      desc: isDarkBg ? "text-slate-300" : "text-slate-500",
      cardBg: isDarkBg ? "bg-white/10" : "bg-[#f8fafc]",
      cardTitle: isDarkBg ? "text-white" : "text-slate-900"
    };
  };

  const theme = getContrastTheme(group.backgroundColor);

  return (
    <section
      className="p-6 sm:p-8 rounded-2xl sm:rounded-3xl border shadow-xs transition-all"
      style={{
        backgroundColor: group.backgroundColor || "#ffffff",
        borderColor: theme.isDarkBg ? "rgba(255,255,255,0.12)" : "rgba(226,232,240,0.9)"
      }}
    >
      {/* Header section */}
      <div className="mb-7">
        <h2 className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${theme.title}`}>
          {group.title}
        </h2>
        {group.description && (
          <p className={`text-sm sm:text-base mt-1.5 max-w-2xl ${theme.desc}`}>
            {group.description}
          </p>
        )}
      </div>

      {localities.length === 0 ? (
        <div className={`border border-dashed p-8 rounded-2xl text-center ${
          theme.isDarkBg ? "border-white/20 bg-white/5" : "border-slate-200 bg-slate-50/80"
        }`}>
          <p className={`text-sm italic ${theme.isDarkBg ? "text-white/50" : "text-slate-400"}`}>
            No active localities available in this group right now.
          </p>
        </div>
      ) : (
        <div
          className={
            group.layoutType === "scroll"
              ? "flex overflow-x-auto gap-4 pb-4 scrollbar-thin scrollbar-thumb-slate-200"
              : "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
          }
        >
          {localities.map((l) => {
            const citySlug = l.city?.slug || selectedCity?.slug || "noida";
            const targetHref = l.slug
              ? buildProgrammaticSearchPath({
                  mode: "Sale",
                  citySlug,
                  localitySlug: l.slug,
                })
              : `/sale/properties-for-sale-in-${citySlug}?locality=${l._id}`;

            return (
              <Link
                key={l._id}
                href={targetHref}
                className={`group flex-shrink-0 p-4 border rounded-2xl transition-all duration-300 flex items-center justify-between gap-3 ${
                  theme.cardBg
                } ${
                  theme.isDarkBg
                    ? "border-white/15 hover:bg-white/15"
                    : "border-slate-200/80 hover:bg-blue-50/60 hover:border-blue-200 hover:shadow-md hover:-translate-y-0.5"
                } ${
                  group.layoutType === "scroll" ? "w-[260px] sm:w-[280px]" : "w-full"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                    theme.isDarkBg
                      ? "bg-white/15 text-white"
                      : "bg-blue-50 text-[#0028b8] group-hover:bg-[#0028b8] group-hover:text-white"
                  }`}>
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </span>
                  <div className="min-w-0">
                    <h3 className={`font-bold text-base line-clamp-1 ${theme.cardTitle}`}>
                      {l.name}
                    </h3>
                    <p className={`text-xs mt-0.5 ${theme.desc}`}>
                      Explore properties
                    </p>
                  </div>
                </div>

                <span className={`text-sm font-bold shrink-0 group-hover:translate-x-0.5 transition-transform ${
                  theme.isDarkBg ? "text-white" : "text-[#0028b8]"
                }`}>
                  →
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
