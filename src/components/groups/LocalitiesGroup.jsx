"use client";

import React from "react";
import { Button } from "@mui/material";
import { useLocation } from "@/components/LocationContext";

export default function LocalitiesGroup({ group }) {
  const { selectedCity } = useLocation();
  const localities = (Array.isArray(group.localities) ? group.localities : []).filter(
    (l) => l.active !== false
  );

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
      desc: isDarkBg ? "text-gray-300" : "text-gray-500",
      borderColor: isDarkBg ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.08)",
      cardBg: isDarkBg ? "bg-white/5" : "bg-white",
      cardTitle: isDarkBg ? "text-white" : "text-gray-800"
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

      {localities.length === 0 ? (
        <div className={`border border-dashed p-8 rounded-xl text-center ${
          theme.isDarkBg ? "border-white/20 bg-white/5" : "border-gray-300 bg-white/60"
        }`}>
          <p className={`text-sm italic ${theme.isDarkBg ? "text-white/40" : "text-gray-400"}`}>
            No active localities available in this group right now.
          </p>
        </div>
      ) : (
        /* Layout Rendering conditional */
        <div 
          className={
            group.layoutType === "scroll"
              ? "flex overflow-x-auto gap-4 pb-4 scrollbar-thin scrollbar-thumb-gray-200"
              : "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
          }
        >
          {localities.map((l) => {
            const citySlug = l.city?.slug || selectedCity?.slug || "noida";
            const targetHref = `/sale/properties-for-sale-in-${citySlug}?locality=${l._id}`;

            return (
              <div 
                key={l._id}
                className={`flex-shrink-0 p-4 border rounded-xl shadow-sm transition-all duration-300 flex flex-col justify-between h-[120px] ${
                  theme.cardBg
                } ${
                  theme.isDarkBg ? "border-white/10" : "border-gray-100"
                } ${
                  group.layoutType === "scroll" ? "w-[240px] sm:w-[260px]" : "w-full"
                }`}
              >
                <div>
                  <h3 className={`font-bold text-base line-clamp-1 ${theme.cardTitle}`}>
                    {l.name}
                  </h3>
                  <p className={`text-xs mt-0.5 ${theme.desc}`}>
                    Explore properties in this sector
                  </p>
                </div>

                <div className="pt-2 border-t border-dashed border-white/10 flex items-center justify-end">
                  <Button
                    variant="outlined"
                    size="small"
                    href={targetHref}
                    sx={{
                      textTransform: "none",
                      borderRadius: "2px",
                      fontWeight: "bold",
                      borderColor: theme.isDarkBg ? "white" : "black",
                      color: theme.isDarkBg ? "white" : "black",
                      width: "100%",
                      "&:hover": {
                        borderColor: theme.isDarkBg ? "white" : "black",
                        backgroundColor: theme.isDarkBg ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.04)"
                      }
                    }}
                  >
                    View Details
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
