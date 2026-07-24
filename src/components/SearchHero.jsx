"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useLocation } from "@/components/LocationContext";
import HomeIcon from "@mui/icons-material/Home";
import KeyIcon from "@mui/icons-material/Key";
import SellIcon from "@mui/icons-material/Sell";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import { Tabs, Tab, Box } from "@mui/material";
import { useAuth } from "@/components/AuthContext";

const BUDGET_OPTIONS_BUY = [
  { label: "5 Lakhs", value: 500000 },
  { label: "10 Lakhs", value: 1000000 },
  { label: "20 Lakhs", value: 2000000 },
  { label: "30 Lakhs", value: 3000000 },
  { label: "50 Lakhs", value: 5000000 },
  { label: "75 Lakhs", value: 7500000 },
  { label: "1 Crore", value: 10000000 },
  { label: "2 Crores", value: 20000000 },
  { label: "5 Crores", value: 50000000 },
  { label: "10 Crores+", value: 100000000 }
];

const BUDGET_OPTIONS_RENT = [
  { label: "5,000", value: 5000 },
  { label: "10,000", value: 10000 },
  { label: "15,000", value: 15000 },
  { label: "25,000", value: 25000 },
  { label: "50,000", value: 50000 },
  { label: "75,000", value: 75000 },
  { label: "1 Lakh", value: 100000 },
  { label: "2 Lakhs+", value: 200000 }
];

const PROPERTY_TYPES = {
  Residential: ["Builder Floor", "Apartment", "PG", "Independent House", "Villa", "Penthouse", "Plot"],
  Commercial: ["Office Space", "Warehouse", "Shop", "Coworking Space", "Showroom", "Land", "Industrial Plot"]
};

export default function SearchHero({ onSearch }) {
  const router = useRouter();
  const { selectedCity, setShowModal } = useLocation();
  const { customer, setShowLoginModal } = useAuth();
  const [searchTab, setSearchTab] = useState("Buy"); // Buy or Rent
  const [searchQuery, setSearchQuery] = useState("");
  const [isExpanded, setIsExpanded] = useState(false);

  // Tabs selection state inside floating panel (0: Property Type, 1: Budget)
  const [activeTab, setActiveTab] = useState(0);

  // Advanced Filters State
  const [sectorType, setSectorType] = useState("Residential"); // Residential or Commercial
  const [selectedPropertyTypes, setSelectedPropertyTypes] = useState([]);
  const [selectedBhk, setSelectedBhk] = useState([]);
  const [furnishingStatus, setFurnishingStatus] = useState("");
  const [minBudget, setMinBudget] = useState("");
  const [maxBudget, setMaxBudget] = useState("");

  const containerRef = useRef(null);

  // Click outside to collapse panel
  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsExpanded(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handlePropertyTypeToggle = (type) => {
    setSelectedPropertyTypes(prev =>
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const handleBhkToggle = (val) => {
    setSelectedBhk(prev =>
      prev.includes(val) ? prev.filter(v => v !== val) : [...prev, val]
    );
  };

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();

    // 1. Build path details
    const citySlug = selectedCity?.slug || "noida";
    const modeSlug = searchTab === "Buy" ? "sale" : "rent";
    const targetPath = `/${modeSlug}/properties-for-${modeSlug}-in-${citySlug}`;

    // 2. Build Query parameters
    const paramsObj = new URLSearchParams();
    if (searchQuery.trim()) paramsObj.set("search", searchQuery.trim());
    paramsObj.set("sectorType", sectorType);
    if (selectedPropertyTypes.length > 0) paramsObj.set("propertyType", selectedPropertyTypes.join(","));
    if (selectedBhk.length > 0) paramsObj.set("bhk", selectedBhk.join(","));
    if (searchTab === "Rent" && furnishingStatus) paramsObj.set("furnishingStatus", furnishingStatus);
    if (minBudget) paramsObj.set("minPrice", minBudget);
    if (maxBudget) paramsObj.set("maxPrice", maxBudget);

    router.push(`${targetPath}?${paramsObj.toString()}`);
    setIsExpanded(false);

    if (onSearch) {
      onSearch({
        searchTab,
        searchQuery: searchQuery.trim(),
        sectorType,
        propertyTypes: selectedPropertyTypes,
        bhk: selectedBhk,
        furnishingStatus: searchTab === "Rent" ? furnishingStatus : undefined,
        minBudget,
        maxBudget
      });
    }
  };

  const budgetOptions = searchTab === "Buy" ? BUDGET_OPTIONS_BUY : BUDGET_OPTIONS_RENT;

  return (
    <div ref={containerRef} className="relative mt-8 max-w-3xl w-full">
      {/* 3D Buy/Rent Selection Tabs with MUI Icons */}
      <div className="flex gap-4 mb-4">
        <button
          type="button"
          onClick={() => {
            setSearchTab("Buy");
            setFurnishingStatus("");
            setMinBudget("");
            setMaxBudget("");
          }}
          className={`flex items-center gap-2 px-6 py-3 text-sm font-bold rounded-xl transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0.5 ${searchTab === "Buy"
              ? "bg-white text-black shadow-[0_6px_0_0_#d4d4d8] border border-zinc-200"
              : "bg-white/10 text-white hover:bg-white/20 shadow-[0_4px_0_0_rgba(255,255,255,0.1)] border border-white/5"
            }`}
        >
          <HomeIcon className="w-5 h-5" /> Buy
        </button>
        <button
          type="button"
          onClick={() => {
            setSearchTab("Rent");
            setFurnishingStatus("");
            setMinBudget("");
            setMaxBudget("");
          }}
          className={`flex items-center gap-2 px-6 py-3 text-sm font-bold rounded-xl transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0.5 ${searchTab === "Rent"
              ? "bg-white text-black shadow-[0_6px_0_0_#d4d4d8] border border-zinc-200"
              : "bg-white/10 text-white hover:bg-white/20 shadow-[0_4px_0_0_rgba(255,255,255,0.1)] border border-white/5"
            }`}
        >
          <KeyIcon className="w-5 h-5" /> Rent
        </button>
        <button
          type="button"
          onClick={() => {
            if (customer) {
              router.push("/post-property");
            } else {
              setShowLoginModal(true);
            }
          }}
          className="flex items-center gap-2 px-6 py-3 text-sm font-bold rounded-xl transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0.5 bg-white/10 text-white hover:bg-white/20 shadow-[0_4px_0_0_rgba(255,255,255,0.1)] border border-white/5 cursor-pointer"
        >
          <SellIcon className="w-5 h-5" /> Sale
        </button>
      </div>

      {/* Main Search Bar Wrapper */}
      <div className="bg-white/10 backdrop-blur-lg border border-white/15 rounded-2xl p-2.5 shadow-2xl relative">
        <div className="flex items-center bg-white rounded-xl shadow-inner overflow-hidden">
          {/* Location Button on the left with LocationIcon */}
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="flex items-center gap-1 px-4 py-3 shrink-0 border-r border-gray-200 text-gray-800 hover:bg-gray-50 transition font-bold text-xs sm:text-sm"
          >
            <LocationOnIcon className="w-4 h-4 text-zinc-600" />
            <span>{selectedCity?.name || "Choose City"}</span>
            <ArrowDropDownIcon className="w-4 h-4 text-zinc-400" />
          </button>

          {/* Search Input Box */}
          <form onSubmit={handleSearchSubmit} className="flex-1 flex items-center">
            <input
              type="text"
              placeholder={
                selectedCity?.name
                  ? `Search projects, societies or localities in ${selectedCity.name}...`
                  : "Search properties or projects..."
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setIsExpanded(true)}
              className="flex-1 h-12 px-4 text-black text-sm outline-none placeholder-gray-400 font-medium"
            />
            <button
              type="submit"
              className="m-1.5 px-6 h-9 rounded-lg bg-black text-white hover:bg-zinc-900 transition font-extrabold text-xs sm:text-sm shrink-0"
            >
              Search
            </button>
          </form>
        </div>

        {/* Floating Expandable Advanced Filters Panel */}
        {isExpanded && (
          <div className="absolute top-full left-0 right-0 mt-0 z-[9999] bg-white rounded-b-xl p-5 border-x border-b border-zinc-200 text-zinc-800 shadow-2xl animate-fadeIn space-y-5">
            {/* MUI Tabs for Budget vs Property Type */}
            <Box sx={{ borderBottom: 1, borderColor: "divider", mb: 2 }}>
              <Tabs
                value={activeTab}
                onChange={(e, val) => setActiveTab(val)}
                textColor="inherit"
                TabIndicatorProps={{ sx: { bgcolor: "black" } }}
                sx={{
                  "& .MuiTab-root": {
                    textTransform: "none",
                    fontWeight: "bold",
                    fontSize: "0.85rem",
                    color: "#71717a",
                    "&.Mui-selected": { color: "black" }
                  }
                }}
              >
                <Tab label="Property Type" />
                <Tab label="Budget" />
              </Tabs>
            </Box>

            {/* TAB CONTENT 1: Property Type Details */}
            {activeTab === 0 && (
              <div className="space-y-5">
                {/* Sector Type (Residential vs Commercial) */}
                <div>
                  <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest block mb-2">Sector Type</span>
                  <div className="flex gap-2">
                    {["Residential", "Commercial"].map((sector) => (
                      <button
                        key={sector}
                        type="button"
                        onClick={() => {
                          setSectorType(sector);
                          setSelectedPropertyTypes([]);
                        }}
                        className={`px-4 py-1.5 text-xs font-bold rounded-lg border transition ${sectorType === sector
                            ? "bg-black text-white border-black"
                            : "bg-white text-zinc-600 border-zinc-200 hover:border-zinc-400"
                          }`}
                      >
                        {sector}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Property Subtypes Multi-Selection */}
                <div>
                  <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest block mb-2">Property Types ({sectorType})</span>
                  <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto pr-1">
                    {PROPERTY_TYPES[sectorType].map((type) => {
                      const isSel = selectedPropertyTypes.includes(type);
                      return (
                        <button
                          key={type}
                          type="button"
                          onClick={() => handlePropertyTypeToggle(type)}
                          className={`px-3 py-1 text-xs rounded-full border transition font-medium ${isSel
                              ? "bg-zinc-100 text-zinc-900 border-zinc-900"
                              : "bg-white text-zinc-500 border-zinc-200 hover:border-zinc-300"
                            }`}
                        >
                          {type} {isSel && "✓"}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* BHK Configuration (Only for Residential) */}
                {sectorType === "Residential" && (
                  <div>
                    <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest block mb-2">BHK Configuration</span>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, "5+"].map((bhkVal) => {
                        const isSel = selectedBhk.includes(bhkVal);
                        return (
                          <button
                            key={bhkVal}
                            type="button"
                            onClick={() => handleBhkToggle(bhkVal)}
                            className={`w-12 h-9 flex items-center justify-center text-xs font-bold rounded-lg border transition ${isSel
                                ? "bg-black text-white border-black"
                                : "bg-white text-zinc-600 border-zinc-200 hover:border-zinc-400"
                              }`}
                          >
                            {bhkVal} {typeof bhkVal === "number" && "BHK"}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Furnishing Status Options (Only visible when Rent category is selected) */}
                {searchTab === "Rent" && (
                  <div>
                    <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest block mb-2">Furnishing Status</span>
                    <div className="flex gap-2">
                      {["Unfurnished", "Semi-Furnished", "Fully-Furnished"].map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => setFurnishingStatus(prev => prev === status ? "" : status)}
                          className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition ${furnishingStatus === status
                              ? "bg-black text-white border-black"
                              : "bg-white text-zinc-600 border-zinc-200 hover:border-zinc-400"
                            }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB CONTENT 2: Budget Details */}
            {activeTab === 1 && (
              <div className="space-y-4">
                <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest block">Budget Limit</span>
                <div className="grid grid-cols-2 gap-4">
                  {/* Min Budget */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase">Min Price</label>
                    <select
                      value={minBudget}
                      onChange={(e) => setMinBudget(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-zinc-200 bg-white text-xs outline-none focus:border-black font-semibold"
                    >
                      <option value="">No Min</option>
                      {budgetOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {searchTab === "Buy" ? `₹${opt.label}` : `₹${opt.label} /mo`}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Max Budget */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase">Max Price</label>
                    <select
                      value={maxBudget}
                      onChange={(e) => setMaxBudget(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-zinc-200 bg-white text-xs outline-none focus:border-black font-semibold"
                    >
                      <option value="">No Max</option>
                      {budgetOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {searchTab === "Buy" ? `₹${opt.label}` : `₹${opt.label} /mo`}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons Row */}
            <div className="pt-4 border-t border-zinc-100 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setSelectedPropertyTypes([]);
                  setSelectedBhk([]);
                  setFurnishingStatus("");
                  setMinBudget("");
                  setMaxBudget("");
                }}
                className="px-4 py-2 rounded-lg text-xs font-bold text-zinc-500 hover:text-zinc-800 transition"
              >
                Reset Filters
              </button>
              <button
                type="button"
                onClick={() => handleSearchSubmit()}
                className="px-6 py-2 rounded-lg text-xs font-bold bg-black text-white hover:bg-zinc-800 transition"
              >
                Apply Filters
              </button>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}
