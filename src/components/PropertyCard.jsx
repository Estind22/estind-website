"use client";

import React from "react";
import Link from "next/link";
import HomeIcon from "@mui/icons-material/Home";
import SquareFootIcon from "@mui/icons-material/SquareFoot";
import CorporateFareIcon from "@mui/icons-material/CorporateFare";
import CompassCalibrationIcon from "@mui/icons-material/CompassCalibration";
import EscalatorIcon from "@mui/icons-material/Escalator";

export default function PropertyCard({ prop, onActionClick }) {
  const formatPriceLabel = (num) => {
    if (!num) return "-";
    if (num >= 10000000) return `${(num / 10000000).toFixed(2)} Cr`;
    if (num >= 100000) return `${(num / 100000).toFixed(2)} Lakh`;
    return `₹${num.toLocaleString()}`;
  };

  return (
    <div className="bg-white rounded-2xl border border-zinc-200/80 overflow-hidden flex flex-col md:flex-row hover:border-zinc-400 transition-all duration-300">
      {/* Left side: Locked aspect-ratio Image layout */}
      <div className="w-full md:w-[35%] h-[260px] md:h-auto min-h-[260px] bg-zinc-100 relative shrink-0 overflow-hidden">
        <img
          src={prop.images?.[0] || "/default_property.png"}
          alt={prop.title}
          className="w-full h-full object-cover"
        />
        {prop.bookingStatus && (
          <span className={`absolute top-3 left-3 px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider text-white ${
            prop.bookingStatus === "Available" ? "bg-emerald-600" : "bg-zinc-700"
          }`}>
            {prop.bookingStatus}
          </span>
        )}
      </div>

      {/* Right side: Information block */}
      <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between space-y-4">
        <div className="space-y-1">
          <h3 className="text-xl sm:text-2xl font-black text-zinc-950 tracking-tight">
            {prop.title}
          </h3>
          <p className="text-xs font-semibold text-zinc-500">
            {prop.bhk ? `${prop.bhk} BHK ` : ""}{prop.propertyType} for {prop.listingType} in {prop.locality?.name || ""}, {prop.city?.name || ""}
          </p>
          <div className="text-lg sm:text-xl font-black text-black pt-1">
            {formatPriceLabel(prop.price)}
          </div>
        </div>

        {/* Specifications Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-3 gap-x-2 text-zinc-700 text-xs font-semibold border-y border-zinc-100 py-3">
          <div className="flex items-center gap-1.5">
            <HomeIcon className="w-4 h-4 text-zinc-400" />
            <span>{prop.bhk ? `${prop.bhk} BHK` : ""} {prop.bathrooms ? `+ ${prop.bathrooms} Bath` : ""}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <SquareFootIcon className="w-4 h-4 text-zinc-400" />
            <span>{prop.areaValue} {prop.areaUnit}</span>
          </div>

          {prop.furnishingStatus && (
            <div className="flex items-center gap-1.5">
              <CorporateFareIcon className="w-4 h-4 text-zinc-400" />
              <span>{prop.furnishingStatus}</span>
            </div>
          )}

          {prop.facing && (
            <div className="flex items-center gap-1.5">
              <CompassCalibrationIcon className="w-4 h-4 text-zinc-400" />
              <span>{prop.facing} Facing</span>
            </div>
          )}

          {prop.floor && (
            <div className="flex items-center gap-1.5">
              <EscalatorIcon className="w-4 h-4 text-zinc-400" />
              <span>Floor {prop.floor}</span>
            </div>
          )}
        </div>

        {/* Description snippet */}
        {prop.description && (
          <p className="text-xs text-zinc-400 leading-relaxed line-clamp-2">
            {prop.description}
          </p>
        )}

        {/* Buttons Row */}
        <div className="flex items-center justify-between pt-2 flex-wrap gap-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onActionClick(prop._id, "Enquiry")}
              className="px-4 h-10 border border-zinc-300 hover:border-zinc-400 hover:bg-zinc-50 text-zinc-800 text-xs font-bold rounded-full transition cursor-pointer"
            >
              Enquire Now
            </button>

            <button
              type="button"
              onClick={() => onActionClick(prop._id, "Call Request")}
              className="px-4 h-10 bg-[#0d5c46] hover:bg-[#093f30] text-white text-xs font-bold rounded-full transition cursor-pointer"
            >
              Request a Call
            </button>
          </div>

          {/* View Details Page link */}
          <Link
            href={`/properties/${prop.slug}-for-${prop.listingType.toLowerCase()}-in-${prop.locality?.slug || "locality"}-in-${prop.city?.slug || "city"}`}
            className="px-5 h-10 rounded-full bg-black hover:bg-zinc-900 text-white text-xs font-bold flex items-center justify-center transition"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}
