"use client";

import React from "react";
import { Button } from "@mui/material";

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
    if (!hexColor) return { isDarkBg: false, title: "text-gray-900", desc: "text-gray-500" };
    const cleanHex = hexColor.replace("#", "");
    if (cleanHex.length !== 6) {
      return { isDarkBg: false, title: "text-gray-900", desc: "text-gray-500" };
    }
    const r = parseInt(cleanHex.substring(0, 2), 16);
    const g = parseInt(cleanHex.substring(2, 4), 16);
    const b = parseInt(cleanHex.substring(4, 6), 16);
    const yiq = (r * 299 + g * 587 + b * 114) / 1000;
    const isDarkBg = yiq < 128;
    return {
      isDarkBg,
      title: isDarkBg ? "text-white" : "text-gray-900",
      desc: isDarkBg ? "text-gray-300" : "text-gray-500"
    };
  };

  const theme = getContrastTheme(group.backgroundColor);

  return (
    <div
      className="p-6 sm:p-8 rounded-2xl border mb-8 transition-all"
      style={{ 
        backgroundColor: group.backgroundColor || "#ffffff",
        borderColor: theme.isDarkBg ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)"
      }}
    >
      {/* Header section */}
      <div className="mb-6">
        <h2 className={`text-2xl sm:text-3xl font-extrabold ${theme.title}`}>
          {group.title}
        </h2>
        {group.description && (
          <p className={`text-sm sm:text-base mt-1.5 max-w-2xl ${theme.desc}`}>
            {group.description}
          </p>
        )}
      </div>

      {properties.length === 0 ? (
        <div className="bg-white/60 backdrop-blur-sm border border-dashed border-gray-300 p-8 rounded-xl text-center">
          <p className="text-gray-400 text-sm italic">No active properties available in this group right now.</p>
        </div>
      ) : (
        /* Layout Rendering conditional */
        <div
          className={
            group.layoutType === "scroll"
              ? "flex overflow-x-auto gap-4 pb-4 scrollbar-thin scrollbar-thumb-gray-200"
              : "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5"
          }
        >
          {properties.map((p) => {
            const hasImage = Array.isArray(p.images) && p.images.length > 0;
            const displayImage = hasImage ? p.images[0] : "/hero_bg.png"; // Fallback placeholder

            return (
              <div
                key={p._id}
                className={`group flex-shrink-0 bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 ${group.layoutType === "scroll" ? "w-[260px] sm:w-[280px]" : "w-full"
                  }`}
              >
                {/* Image Section */}
                <div className="relative h-44 overflow-hidden bg-gray-100">
                  <img
                    src={displayImage}
                    alt={p.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  {p.listingType && (
                    <span className="absolute top-2 left-2 text-[10px] font-bold uppercase tracking-wider bg-black text-white px-2 py-0.5 rounded">
                      For {p.listingType}
                    </span>
                  )}
                </div>

                {/* Body Details */}
                <div className="p-4">
                  <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                    {p.propertyType || "Residential"}
                  </span>

                  <h3 className="font-bold text-gray-800 text-base mt-1 line-clamp-1 group-hover:text-black transition-colors">
                    {p.title}
                  </h3>

                  <p className="text-gray-500 text-xs mt-0.5">
                    📍 {p.locality?.name || "Local Area"}
                  </p>

                  <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-gray-400 block uppercase font-bold tracking-wider">Price</span>
                      <span className="text-base font-extrabold text-gray-900">
                        {formatPrice(p.price)}
                        {p.listingType === "Rent" && <span className="text-xs font-normal text-gray-500">/mo</span>}
                      </span>
                    </div>

                    {(() => {
                      const typeSlug = p.listingType === "Rent" ? "rent" : "sale";
                      const locSlug = p.locality?.slug || "locality";
                      const citySlug = p.city?.slug || "city";
                      const seoSlug = `${p.slug}-for-${typeSlug}-in-${locSlug}-in-${citySlug}`;
                      
                      return (
                        <Button
                          variant="outlined"
                          size="small"
                          href={`/properties/${seoSlug}`}
                          sx={{
                            textTransform: "none",
                            borderRadius: "2px",
                            fontWeight: "bold",
                            borderColor: "black",
                            color: "black",
                            "&:hover": {
                              borderColor: "black",
                              backgroundColor: "rgba(0, 0, 0, 0.04)"
                            }
                          }}
                        >
                          View Details
                        </Button>
                      );
                    })()}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
