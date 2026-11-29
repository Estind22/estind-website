"use client";

import React from "react";
import Link from "next/link";

export default function ProjectsGroup({ group }) {
  // Only display projects that are active
  const projects = (Array.isArray(group.projects) ? group.projects : []).filter(
    (p) => p.active !== false
  );

  // Helper to determine text brightness color depending on hex background brightness
  const getContrastTheme = (hexColor) => {
    if (!hexColor) return { isDarkBg: false, title: "text-slate-900", desc: "text-slate-500" };
    const cleanHex = hexColor.replace("#", "");
    if (cleanHex.length !== 6) {
      return { isDarkBg: false, title: "text-slate-900", desc: "text-slate-500" };
    }
    const r = parseInt(cleanHex.substring(0, 2), 16);
    const g = parseInt(cleanHex.substring(2, 4), 16);
    const b = parseInt(cleanHex.substring(4, 6), 16);
    const yiq = (r * 299 + g * 587 + b * 114) / 1000;
    const isDarkBg = yiq < 128;
    return {
      isDarkBg,
      title: isDarkBg ? "text-white" : "text-slate-900",
      desc: isDarkBg ? "text-slate-300" : "text-slate-500"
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

      {projects.length === 0 ? (
        <div className="bg-slate-50/80 border border-dashed border-slate-200 p-8 rounded-2xl text-center">
          <p className="text-slate-400 text-sm italic">No active projects available in this group right now.</p>
        </div>
      ) : (
        <div
          className={
            group.layoutType === "scroll"
              ? "flex overflow-x-auto gap-5 pb-4 scrollbar-thin scrollbar-thumb-slate-200"
              : "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5"
          }
        >
          {projects.map((p) => {
            const hasImage = Array.isArray(p.images) && p.images.length > 0;
            const displayImage = hasImage ? p.images[0] : "/hero_bg.png";

            return (
              <Link
                key={p._id}
                href={`/projects/${p.slug || p._id}`}
                className={`group flex-shrink-0 bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-xs hover:shadow-xl hover:border-blue-200 hover:-translate-y-0.5 transition-all duration-300 flex flex-col ${
                  group.layoutType === "scroll" ? "w-[275px] sm:w-[295px]" : "w-full"
                }`}
              >
                {/* Image Section */}
                <div className="relative h-48 overflow-hidden bg-slate-100">
                  <img
                    src={displayImage}
                    alt={p.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  {p.constructionStatus && (
                    <span className="absolute top-3 left-3 text-[10px] font-bold uppercase tracking-wider bg-[#0028b8] text-white px-2.5 py-1 rounded-full shadow-sm">
                      {p.constructionStatus}
                    </span>
                  )}
                </div>

                {/* Body Details */}
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="inline-block text-[11px] font-bold text-[#0028b8] bg-blue-50 px-2.5 py-0.5 rounded-full">
                      {p.developer || "Premium Developer"}
                    </span>

                    <h3 className="font-bold text-slate-900 text-base mt-2 line-clamp-1 group-hover:text-[#0028b8] transition-colors">
                      {p.name}
                    </h3>

                    <p className="text-slate-500 text-xs mt-1 flex items-center gap-1 truncate">
                      <svg className="w-3.5 h-3.5 text-[#0028b8] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <span className="truncate">{p.locality?.name || "Local Area"}</span>
                    </p>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-slate-100">
                    <span className="w-full inline-flex items-center justify-center py-2.5 rounded-xl bg-blue-50 text-[#0028b8] group-hover:bg-[#0028b8] group-hover:text-white text-xs font-bold transition-colors">
                      View Project →
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
