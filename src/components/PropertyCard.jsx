"use client";

import React from "react";
import Link from "next/link";
import HomeIcon from "@mui/icons-material/Home";
import SquareFootIcon from "@mui/icons-material/SquareFoot";
import EscalatorIcon from "@mui/icons-material/Escalator";

export default function PropertyCard({ prop, onActionClick }) {
  const formatPriceLabel = (num) => {
    if (!num) return "Contact";
    if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)} Cr`;
    if (num >= 100000) return `₹${(num / 100000).toFixed(1)} L`;
    return `₹${num.toLocaleString("en-IN")}`;
  };

  const detailUrl = `/properties/${prop.slug}-for-${(prop.listingType || "sale").toLowerCase()}-in-${prop.locality?.slug || "locality"}-in-${prop.city?.slug || "city"}`;

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden hover:border-blue-200 hover:shadow-xl transition-all duration-300 flex flex-col h-full">
      {/* Top Image with Floating Pills */}
      <Link href={detailUrl} className="relative h-52 w-full bg-slate-100 overflow-hidden shrink-0 block">
        <img
          src={prop.images?.[0] || "/default_property.png"}
          alt={prop.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Top-Right Floating Pill Badges (Reference Style) */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5 flex-wrap justify-end">
          {prop.propertyType && (
            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#0028b8] text-white shadow-sm">
              {prop.propertyType}
            </span>
          )}
          {prop.bookingStatus && (
            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-white/95 backdrop-blur-sm text-slate-800 shadow-sm">
              {prop.bookingStatus}
            </span>
          )}
        </div>
      </Link>

      {/* Card Body */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          {/* Title + Price Row */}
          <div className="flex items-start justify-between gap-3">
            <Link href={detailUrl} className="min-w-0 flex-1">
              <h3 className="text-base font-bold text-slate-900 line-clamp-1 group-hover:text-[#0028b8] transition-colors">
                {prop.title}
              </h3>
            </Link>
            <span className="text-base font-extrabold text-slate-900 shrink-0">
              {formatPriceLabel(prop.price)}
              {prop.listingType === "Rent" && <span className="text-[11px] font-medium text-slate-500">/mo</span>}
            </span>
          </div>

          {/* Locality Subtitle */}
          <p className="text-xs font-medium text-slate-500 mt-0.5 line-clamp-1">
            {prop.locality?.name || "Local Area"}{prop.city?.name ? `, ${prop.city.name}` : ""}
          </p>

          {/* Compact Spec Pills */}
          <div className="flex flex-wrap items-center gap-1.5 mt-3">
            {prop.bhk && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#f8fafc] border border-slate-200/80 text-[11px] font-semibold text-slate-700">
                <HomeIcon sx={{ fontSize: 13 }} className="text-slate-400" />
                {prop.bhk} BHK
              </span>
            )}
            {prop.areaValue && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#f8fafc] border border-slate-200/80 text-[11px] font-semibold text-slate-700">
                <SquareFootIcon sx={{ fontSize: 13 }} className="text-slate-400" />
                {prop.areaValue} {prop.areaUnit}
              </span>
            )}
            {prop.floor && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#f8fafc] border border-slate-200/80 text-[11px] font-semibold text-slate-700">
                <EscalatorIcon sx={{ fontSize: 13 }} className="text-slate-400" />
                Floor {prop.floor}
              </span>
            )}
          </div>
        </div>

        {/* Action Buttons Row */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onActionClick(prop._id, "Enquiry")}
              className="px-3 py-1.5 rounded-lg border border-slate-200 hover:border-[#0028b8] hover:text-[#0028b8] text-slate-700 text-[11px] font-bold transition cursor-pointer"
            >
              Enquire
            </button>
            <button
              type="button"
              onClick={() => onActionClick(prop._id, "Call Request")}
              className="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-[#0028b8] text-[#0028b8] hover:text-white text-[11px] font-bold transition cursor-pointer"
            >
              Call
            </button>
          </div>

          <Link
            href={detailUrl}
            className="px-3.5 py-1.5 rounded-lg bg-[#0028b8] hover:bg-[#001f8f] text-white text-[11px] font-bold transition shrink-0"
          >
            Details →
          </Link>
        </div>
      </div>
    </div>
  );
}
