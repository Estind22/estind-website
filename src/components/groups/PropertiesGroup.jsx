"use client";

import React from "react";
import Link from "next/link";

export default function PropertiesGroup({ group }) {
  // Only display properties that are active and available for booking
  const properties = (Array.isArray(group.properties) ? group.properties : []).filter(
    (p) => p.active !== false && p.bookingStatus === "Available"
  );

  const formatPrice = (price) => {
    if (!price) return "Contact for Price";
    if (price >= 10000000) {
      return `₹${(price / 10000000).toFixed(2)} Cr`;
    }
    if (price >= 100000) {
      return `₹${(price / 100000).toFixed(2)} L`;
    }
    return `₹${price.toLocaleString("en-IN")}`;
  };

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

      {properties.length === 0 ? (
        <div className="bg-slate-50/80 border border-dashed border-slate-200 p-8 rounded-2xl text-center">
          <p className="text-slate-400 text-sm italic">No active properties available in this group right now.</p>
        </div>
      ) : (
        <div
          className={
            group.layoutType === "scroll"
              ? "flex overflow-x-auto gap-5 pb-4 scrollbar-thin scrollbar-thumb-slate-200"
              : "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5"
          }
        >
          {properties.map((p) => {
            const hasImage = Array.isArray(p.images) && p.images.length > 0;
            const displayImage = hasImage ? p.images[0] : "/hero_bg.png";
            const typeSlug = p.listingType === "Rent" ? "rent" : "sale";
            const locSlug = p.locality?.slug || "locality";
            const citySlug = p.city?.slug || "city";
            const seoSlug = `${p.slug}-for-${typeSlug}-in-${locSlug}-in-${citySlug}`;

            return (
              <Link
                key={p._id}
                href={`/properties/${seoSlug}`}
                className={`group flex-shrink-0 bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-xs hover:shadow-xl hover:border-blue-200 hover:-translate-y-0.5 transition-all duration-300 flex flex-col ${
                  group.layoutType === "scroll" ? "w-[275px] sm:w-[295px]" : "w-full"
                }`}
              >
                {/* Image Section */}
                <div className="relative h-48 overflow-hidden bg-slate-100">
                  <img
                    src={displayImage}
                    alt={p.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  {p.listingType && (
                    <span className="absolute top-3 left-3 text-[10px] font-bold uppercase tracking-wider bg-[#0028b8] text-white px-2.5 py-1 rounded-full shadow-sm">
                      For {p.listingType}
                    </span>
                  )}
                </div>

                {/* Body Details */}
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="inline-block text-[11px] font-bold text-[#0028b8] bg-blue-50 px-2.5 py-0.5 rounded-full">
                      {p.propertyType || "Residential"}
                    </span>

                    <h3 className="font-bold text-slate-900 text-base mt-2 line-clamp-1 group-hover:text-[#0028b8] transition-colors">
                      {p.title}
                    </h3>

                    <p className="text-slate-500 text-xs mt-1 flex items-center gap-1 truncate">
                      <svg className="w-3.5 h-3.5 text-[#0028b8] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <span className="truncate">{p.locality?.name || "Local Area"}</span>
                    </p>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Price</span>
                      <span className="text-base font-extrabold text-slate-900">
                        {formatPrice(p.price)}
                        {p.listingType === "Rent" && <span className="text-xs font-medium text-slate-500">/mo</span>}
                      </span>
                    </div>

                    <span className="px-3.5 py-2 rounded-xl bg-blue-50 text-[#0028b8] group-hover:bg-[#0028b8] group-hover:text-white text-xs font-bold transition-colors shrink-0">
                      View Details →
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
