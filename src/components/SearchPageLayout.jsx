"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams, useParams } from "next/navigation";
import Link from "next/link";
import apiClient, { API_ROUTES } from "@/lib/api";
import { useLocation } from "@/components/LocationContext";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import PhoneIcon from "@mui/icons-material/Phone";
import HomeIcon from "@mui/icons-material/Home";
import BathtubIcon from "@mui/icons-material/Bathtub";
import SquareFootIcon from "@mui/icons-material/SquareFoot";
import CorporateFareIcon from "@mui/icons-material/CorporateFare";
import MeetingRoomIcon from "@mui/icons-material/MeetingRoom";
import CompassCalibrationIcon from "@mui/icons-material/CompassCalibration";
import EscalatorIcon from "@mui/icons-material/Escalator";
import FilterListIcon from "@mui/icons-material/FilterList";
import CloseIcon from "@mui/icons-material/Close";
import { Drawer, IconButton } from "@mui/material";
import EnquiryModal from "@/components/EnquiryModal";
import PropertyCard from "@/components/PropertyCard";
import { useAuth } from "@/components/AuthContext";

const BUDGET_BUY_OPTIONS = [
  { label: "Min", value: "" },
  { label: "10 L", value: 1000000 },
  { label: "20 L", value: 2000000 },
  { label: "30 L", value: 3000000 },
  { label: "50 L", value: 5000000 },
  { label: "75 L", value: 7500000 },
  { label: "1 Cr", value: 10000000 },
  { label: "2 Cr", value: 20000000 },
  { label: "5 Cr", value: 50000000 },
  { label: "10 Cr+", value: 100000000 }
];

const BUDGET_RENT_OPTIONS = [
  { label: "Min", value: "" },
  { label: "5k", value: 5000 },
  { label: "10k", value: 10000 },
  { label: "15k", value: 15000 },
  { label: "25k", value: 25000 },
  { label: "50k", value: 50000 },
  { label: "75k", value: 75000 },
  { label: "1 L", value: 100000 },
  { label: "2 L+", value: 200000 }
];

const PROPERTY_TYPES = {
  Residential: ["Apartment", "Builder Floor", "Plot", "Villa", "Independent House", "Penthouse"],
  Commercial: ["Office Space", "Warehouse", "Shop", "Coworking Space", "Showroom", "Land"]
};

const BHK_LIST = ["1 BHK", "1.5 BHK", "2 BHK", "2.5 BHK", "3 BHK", "3.5 BHK", "4 BHK", "5 BHK", "6 BHK", "Studio"];

export default function SearchPageLayout({ mode = "Sale" }) {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const { customer, setShowLoginModal } = useAuth();
  const { selectedCity } = useLocation();
  const prevCitySlugRef = useRef(null);

  // Parsing slug e.g. "properties-for-sale-in-noida"
  const rawSlug = params?.slug || "";
  const citySlug = rawSlug.split("-in-")[1] || "";

  const [city, setCity] = useState(null);
  const [allLocalities, setAllLocalities] = useState([]);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquiryType, setEnquiryType] = useState("Enquiry");
  const [selectedPropertyId, setSelectedPropertyId] = useState(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync state from query parameters
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const sectorType = searchParams.get("sectorType") || "Residential";
  const propertyTypes = searchParams.get("propertyType") ? searchParams.get("propertyType").split(",") : [];
  const bhks = searchParams.get("bhk") ? searchParams.get("bhk").split(",") : [];
  const localities = searchParams.get("locality") ? searchParams.get("locality").split(",") : [];
  const furnishingStatus = searchParams.get("furnishingStatus") || "";

  // Update URL search parameters (accepts a batch of updates to avoid router state race conditions)
  const updateQueryParams = (updates) => {
    const nextParams = new URLSearchParams(window.location.search);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === undefined || value === null || value === "" || (Array.isArray(value) && value.length === 0)) {
        nextParams.delete(key);
      } else {
        nextParams.set(key, Array.isArray(value) ? value.join(",") : String(value));
      }
    });
    router.push(`${window.location.pathname}?${nextParams.toString()}`);
  };

  const handleModeSwitch = (newMode) => {
    if (newMode === mode) return;
    const modeSlug = newMode === "Sale" ? "sale" : "rent";
    const targetPath = `/${modeSlug}/properties-for-${modeSlug}-in-${citySlug}`;
    const currentQueryString = window.location.search;
    router.push(`${targetPath}${currentQueryString}`);
  };

  // 1. Resolve city details by slug
  useEffect(() => {
    if (!citySlug) {
      setError("City details missing in path.");
      setLoading(false);
      return;
    }

    const loadCityAndData = async () => {
      try {
        const cityRes = await apiClient.get(API_ROUTES.CITY_BY_SLUG(citySlug));
        const cityObj = cityRes.data?.data;
        if (!cityObj) {
          throw new Error("Target city not found");
        }
        setCity(cityObj);
      } catch (err) {
        console.error(err);
        setError("Could not resolve location parameters.");
        setLoading(false);
      }
    };

    loadCityAndData();
  }, [citySlug]);

  // 1a. Reload / navigate when user changes city from Navbar LocationModal
  useEffect(() => {
    const nextSlug = selectedCity?.slug;
    if (!nextSlug) return;

    if (prevCitySlugRef.current === null) {
      prevCitySlugRef.current = nextSlug;
      return;
    }

    if (prevCitySlugRef.current !== nextSlug) {
      prevCitySlugRef.current = nextSlug;
      if (nextSlug !== citySlug) {
        const modeSlug = mode === "Sale" ? "sale" : "rent";
        const nextParams = new URLSearchParams(window.location.search);
        nextParams.delete("locality"); // Localities belong to the previous city
        const qs = nextParams.toString();
        router.push(`/${modeSlug}/properties-for-${modeSlug}-in-${nextSlug}${qs ? `?${qs}` : ""}`);
      }
    }
  }, [selectedCity?.slug, citySlug, mode, router]);

  // 1b. Load active localities in selected city
  useEffect(() => {
    if (!city?._id) return;
    const fetchLocalities = async () => {
      try {
        const res = await apiClient.get("/localities", { params: { city: city._id, active: true } });
        setAllLocalities(res.data?.data?.localities || res.data?.data || []);
      } catch (err) {
        console.error("Failed to load localities for search sidebar", err);
      }
    };
    fetchLocalities();
  }, [city]);

  // 2. Fetch properties matching active query filters
  useEffect(() => {
    if (!city?._id) return;

    const fetchFilteredProperties = async () => {
      setLoading(true);
      try {
        const res = await apiClient.get("/properties", {
          params: {
            city: city._id,
            listingType: mode,
            active: "true",
            sectorType,
            locality: localities.length > 0 ? localities.join(",") : undefined,
            propertyType: propertyTypes.length > 0 ? propertyTypes.join(",") : undefined,
            bhk: bhks.length > 0 ? bhks.map(b => b.replace(" BHK", "").replace(" BHK", "")).join(",") : undefined,
            minPrice: minPrice || undefined,
            maxPrice: maxPrice || undefined,
            furnishingStatus: furnishingStatus || undefined
          }
        });
        setProperties(res.data?.data?.properties || []);
      } catch (err) {
        console.error("Failed to load search properties", err);
      } finally {
        setLoading(false);
      }
    };

    fetchFilteredProperties();
  }, [city, minPrice, maxPrice, sectorType, searchParams]);

  // Filters Event Handlers
  const handleSectorChange = (val) => {
    updateQueryParams({
      sectorType: val,
      propertyType: [] // Reset sub-type selections
    });
  };

  const handlePropertyTypeToggle = (type) => {
    const next = propertyTypes.includes(type)
      ? propertyTypes.filter(t => t !== type)
      : [...propertyTypes, type];
    updateQueryParams({ propertyType: next });
  };

  const handleLocalityToggle = (locId) => {
    const next = localities.includes(locId)
      ? localities.filter(id => id !== locId)
      : [...localities, locId];
    updateQueryParams({ locality: next });
  };

  const handleBhkToggle = (bhkText) => {
    const rawVal = bhkText.replace(" BHK", "");
    const next = bhks.includes(rawVal)
      ? bhks.filter(b => b !== rawVal)
      : [...bhks, rawVal];
    updateQueryParams({ bhk: next });
  };

  const handleFurnishingStatusToggle = (status) => {
    const next = furnishingStatus === status ? "" : status;
    updateQueryParams({ furnishingStatus: next });
  };

  const handleActionClick = (propId, type) => {
    if (!customer) {
      setShowLoginModal(true);
    } else {
      setSelectedPropertyId(propId);
      setEnquiryType(type);
      setEnquiryOpen(true);
    }
  };

  const handleEnquirySuccess = (enquiryData) => {
    // Handled visually in EnquiryModal success state panel
  };

  const budgetOptions = mode === "Sale" ? BUDGET_BUY_OPTIONS : BUDGET_RENT_OPTIONS;

  const formatPriceLabel = (num) => {
    if (!num) return "-";
    if (num >= 10000000) return `${(num / 10000000).toFixed(2)} Cr`;
    if (num >= 100000) return `${(num / 100000).toFixed(2)} Lakh`;
    return `₹${num.toLocaleString()}`;
  };

  if (error) {
    return (
      <div className="py-20 text-center">
        <h2 className="text-2xl font-bold text-red-600">Search Error</h2>
        <p className="text-gray-500 mt-2">{error}</p>
        <Link href="/" className="inline-block mt-4 px-6 py-2 bg-black text-white rounded-full text-xs font-bold">
          Go Home
        </Link>
      </div>
    );
  }

  const hasActiveFilters =
    minPrice ||
    maxPrice ||
    sectorType !== "Residential" ||
    propertyTypes.length > 0 ||
    bhks.length > 0 ||
    localities.length > 0 ||
    furnishingStatus;

  const handleResetFilters = () => {
    router.push(window.location.pathname);
  };

  const renderFiltersHeader = () => (
    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
      <span className="text-sm font-extrabold text-slate-900">Filters</span>
      {hasActiveFilters && (
        <button
          type="button"
          onClick={handleResetFilters}
          className="text-xs font-bold text-[#0028b8] hover:underline cursor-pointer"
        >
          Reset all
        </button>
      )}
    </div>
  );

  return (
    <div className="bg-gradient-to-br from-[#edf2fa] via-[#f1f5f9] to-[#e6eef9] min-h-screen pb-20 w-full">
      {/* Breadcrumb Header */}
      <div className="w-full px-4 sm:px-8 lg:px-12 pt-5 pb-3 text-xs text-slate-500 font-semibold flex flex-wrap items-center gap-2">
        <Link href="/" className="hover:text-[#0028b8] transition">Home</Link>
        <span>&gt;</span>
        <span className="text-slate-600">{mode}</span>
        <span>&gt;</span>
        <span className="text-slate-900 font-bold capitalize">Property for {mode.toLowerCase()} in {city?.name || "Noida"}</span>
      </div>

      <div className="w-full px-4 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-2">

        {/* LEFT COLUMN (Desktop Only): Clean Filters Sidebar Card */}
        <aside className="hidden lg:block lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-5 lg:sticky lg:top-24">
          {renderFiltersHeader()}

          {/* 0. Listing Type Tab Switcher */}
          <div className="space-y-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Listing Type</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleModeSwitch("Sale")}
                className={`py-2 text-xs font-bold rounded-full border transition cursor-pointer ${
                  mode === "Sale"
                    ? "bg-[#0028b8] text-white border-[#0028b8]"
                    : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                }`}
              >
                Buy
              </button>
              <button
                type="button"
                onClick={() => handleModeSwitch("Rent")}
                className={`py-2 text-xs font-bold rounded-full border transition cursor-pointer ${
                  mode === "Rent"
                    ? "bg-[#0028b8] text-white border-[#0028b8]"
                    : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                }`}
              >
                Rent
              </button>
            </div>
          </div>

          {/* 1. Budget dropdown selects */}
          <div className="space-y-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Budget</span>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={minPrice}
                onChange={(e) => updateQueryParams({ minPrice: e.target.value })}
                className="w-full h-10 px-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white outline-none focus:border-[#0028b8] text-slate-800"
              >
                <option value="">Min</option>
                {budgetOptions.filter(o => o.value !== "").map(opt => (
                  <option key={opt.value} value={opt.value}>₹ {opt.label}</option>
                ))}
              </select>

              <select
                value={maxPrice}
                onChange={(e) => updateQueryParams({ maxPrice: e.target.value })}
                className="w-full h-10 px-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white outline-none focus:border-[#0028b8] text-slate-800"
              >
                <option value="">Max</option>
                {budgetOptions.filter(o => o.value !== "").map(opt => (
                  <option key={opt.value} value={opt.value}>₹ {opt.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* 2. Building Type Selector */}
          <div className="space-y-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Sector Type</span>
            <div className="grid grid-cols-2 gap-2">
              {["Residential", "Commercial"].map(type => (
                <button
                  key={type}
                  type="button"
                  onClick={() => handleSectorChange(type)}
                  className={`py-2 text-xs font-bold rounded-full border transition cursor-pointer ${
                    sectorType === type
                      ? "bg-blue-50 text-[#0028b8] border-[#0028b8]"
                      : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* 2b. Localities Checklist */}
          {allLocalities.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Localities</span>
              <div className="flex flex-wrap gap-1.5 max-h-[150px] overflow-y-auto pr-1">
                {allLocalities.map(loc => {
                  const isSel = localities.includes(loc._id);
                  return (
                    <button
                      key={loc._id}
                      type="button"
                      onClick={() => handleLocalityToggle(loc._id)}
                      className={`px-3 py-1.5 rounded-full border text-xs font-semibold transition cursor-pointer ${
                        isSel
                          ? "bg-[#0028b8] text-white border-[#0028b8]"
                          : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      {loc.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. Property Type List Pills */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Property Type</span>
            <div className="flex flex-wrap gap-1.5">
              {PROPERTY_TYPES[sectorType].map(type => {
                const isSel = propertyTypes.includes(type);
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => handlePropertyTypeToggle(type)}
                    className={`px-3 py-1.5 rounded-full border text-xs font-semibold transition cursor-pointer ${
                      isSel
                        ? "bg-[#0028b8] text-white border-[#0028b8]"
                        : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Bedrooms Selectors (only for residential) */}
          {sectorType === "Residential" && (
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Select BHK</span>
              <div className="flex flex-wrap gap-1.5">
                {BHK_LIST.map(bhkOption => {
                  const isSel = bhks.includes(bhkOption.replace(" BHK", ""));
                  return (
                    <button
                      key={bhkOption}
                      type="button"
                      onClick={() => handleBhkToggle(bhkOption)}
                      className={`px-3 py-1.5 rounded-full border text-xs font-semibold transition cursor-pointer ${
                        isSel
                          ? "bg-[#0028b8] text-white border-[#0028b8]"
                          : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      {bhkOption}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 5. Furnishing Status */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Furnishing Status</span>
            <div className="flex flex-wrap gap-1.5">
              {["Unfurnished", "Semi-Furnished", "Fully-Furnished"].map(status => {
                const isSel = furnishingStatus === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => handleFurnishingStatusToggle(status)}
                    className={`px-3 py-1.5 rounded-full border text-xs font-semibold transition cursor-pointer ${
                      isSel
                        ? "bg-[#0028b8] text-white border-[#0028b8]"
                        : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    {status}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* RIGHT COLUMN: Heading + Mobile Filter Trigger + 3-Column Property Grid */}
        <div className="lg:col-span-9 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Homes {mode === "Sale" ? "for Sale" : "for Rent"} in{" "}
                <span className="text-[#0028b8]">{city?.name || "Noida"}</span>
              </h1>
              {!loading && (
                <span className="text-xs font-semibold text-slate-500 mt-1 inline-block">
                  {properties.length} {properties.length === 1 ? "property" : "properties"} found
                </span>
              )}
            </div>

            {/* Mobile Filter Drawer Trigger Button */}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 shadow-xs text-xs font-bold text-slate-800 hover:border-[#0028b8] hover:text-[#0028b8] transition cursor-pointer"
            >
              <FilterListIcon sx={{ fontSize: 17 }} className="text-[#0028b8]" />
              <span>Filters</span>
              {hasActiveFilters && (
                <span className="w-2 h-2 rounded-full bg-[#0028b8]" />
              )}
            </button>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 bg-[#f8fafc] border border-slate-200/80 rounded-2xl">
              <div className="w-10 h-10 border-4 border-blue-100 border-t-[#0028b8] rounded-full animate-spin"></div>
              <p className="text-slate-500 font-medium text-xs mt-3">Loading listing matches...</p>
            </div>
          ) : properties.length === 0 ? (
            <div className="bg-[#f8fafc] rounded-2xl p-10 border border-slate-200 text-center py-20">
              <span className="text-5xl mb-4 block">🏡</span>
              <h3 className="text-lg font-bold text-slate-900 mt-4">No properties matching filters</h3>
              <p className="text-slate-500 text-sm mt-1 max-w-sm mx-auto">
                Try widening your price range, toggling property types, or resetting search options.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-5 px-5 py-2.5 rounded-full bg-[#0028b8] hover:bg-[#001f8f] text-white text-xs font-bold transition cursor-pointer"
                >
                  Reset Filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {properties.map((prop) => (
                <PropertyCard
                  key={prop._id}
                  prop={prop}
                  onActionClick={handleActionClick}
                />
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Mobile Filters MUI Drawer */}
      <Drawer
        anchor="left"
        open={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        slotProps={{
          paper: {
            sx: {
              width: "88vw",
              maxWidth: "360px",
              bgcolor: "#ffffff",
              display: "flex",
              flexDirection: "column",
            }
          }
        }}
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-white sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <FilterListIcon sx={{ fontSize: 18 }} className="text-[#0028b8]" />
            <span className="text-base font-extrabold text-slate-900">Filters</span>
          </div>
          <div className="flex items-center gap-2">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs font-bold text-[#0028b8] hover:underline cursor-pointer mr-1"
              >
                Reset all
              </button>
            )}
            <IconButton
              size="small"
              onClick={() => setMobileFiltersOpen(false)}
              sx={{ color: "#475569", bgcolor: "#f1f5f9" }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* 0. Listing Type Tab Switcher */}
          <div className="space-y-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Listing Type</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleModeSwitch("Sale")}
                className={`py-2 text-xs font-bold rounded-full border transition cursor-pointer ${
                  mode === "Sale"
                    ? "bg-[#0028b8] text-white border-[#0028b8]"
                    : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                }`}
              >
                Buy
              </button>
              <button
                type="button"
                onClick={() => handleModeSwitch("Rent")}
                className={`py-2 text-xs font-bold rounded-full border transition cursor-pointer ${
                  mode === "Rent"
                    ? "bg-[#0028b8] text-white border-[#0028b8]"
                    : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                }`}
              >
                Rent
              </button>
            </div>
          </div>

          {/* 1. Budget dropdown selects */}
          <div className="space-y-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Budget</span>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={minPrice}
                onChange={(e) => updateQueryParams({ minPrice: e.target.value })}
                className="w-full h-10 px-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white outline-none focus:border-[#0028b8] text-slate-800"
              >
                <option value="">Min</option>
                {budgetOptions.filter(o => o.value !== "").map(opt => (
                  <option key={opt.value} value={opt.value}>₹ {opt.label}</option>
                ))}
              </select>

              <select
                value={maxPrice}
                onChange={(e) => updateQueryParams({ maxPrice: e.target.value })}
                className="w-full h-10 px-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white outline-none focus:border-[#0028b8] text-slate-800"
              >
                <option value="">Max</option>
                {budgetOptions.filter(o => o.value !== "").map(opt => (
                  <option key={opt.value} value={opt.value}>₹ {opt.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* 2. Building Type Selector */}
          <div className="space-y-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Sector Type</span>
            <div className="grid grid-cols-2 gap-2">
              {["Residential", "Commercial"].map(type => (
                <button
                  key={type}
                  type="button"
                  onClick={() => handleSectorChange(type)}
                  className={`py-2 text-xs font-bold rounded-full border transition cursor-pointer ${
                    sectorType === type
                      ? "bg-blue-50 text-[#0028b8] border-[#0028b8]"
                      : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* 2b. Localities Checklist */}
          {allLocalities.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Localities</span>
              <div className="flex flex-wrap gap-1.5 max-h-[150px] overflow-y-auto pr-1">
                {allLocalities.map(loc => {
                  const isSel = localities.includes(loc._id);
                  return (
                    <button
                      key={loc._id}
                      type="button"
                      onClick={() => handleLocalityToggle(loc._id)}
                      className={`px-3 py-1.5 rounded-full border text-xs font-semibold transition cursor-pointer ${
                        isSel
                          ? "bg-[#0028b8] text-white border-[#0028b8]"
                          : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      {loc.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. Property Type List Pills */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Property Type</span>
            <div className="flex flex-wrap gap-1.5">
              {PROPERTY_TYPES[sectorType].map(type => {
                const isSel = propertyTypes.includes(type);
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => handlePropertyTypeToggle(type)}
                    className={`px-3 py-1.5 rounded-full border text-xs font-semibold transition cursor-pointer ${
                      isSel
                        ? "bg-[#0028b8] text-white border-[#0028b8]"
                        : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Bedrooms Selectors (only for residential) */}
          {sectorType === "Residential" && (
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Select BHK</span>
              <div className="flex flex-wrap gap-1.5">
                {BHK_LIST.map(bhkOption => {
                  const isSel = bhks.includes(bhkOption.replace(" BHK", ""));
                  return (
                    <button
                      key={bhkOption}
                      type="button"
                      onClick={() => handleBhkToggle(bhkOption)}
                      className={`px-3 py-1.5 rounded-full border text-xs font-semibold transition cursor-pointer ${
                        isSel
                          ? "bg-[#0028b8] text-white border-[#0028b8]"
                          : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      {bhkOption}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 5. Furnishing Status */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Furnishing Status</span>
            <div className="flex flex-wrap gap-1.5">
              {["Unfurnished", "Semi-Furnished", "Fully-Furnished"].map(status => {
                const isSel = furnishingStatus === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => handleFurnishingStatusToggle(status)}
                    className={`px-3 py-1.5 rounded-full border text-xs font-semibold transition cursor-pointer ${
                      isSel
                        ? "bg-[#0028b8] text-white border-[#0028b8]"
                        : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    {status}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-slate-200 bg-white">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(false)}
            className="w-full py-3 rounded-xl bg-[#0028b8] hover:bg-[#001f8f] text-white text-sm font-bold transition cursor-pointer"
          >
            Show {properties.length} {properties.length === 1 ? "Property" : "Properties"}
          </button>
        </div>
      </Drawer>

      {/* Enquiry Submission Dialog */}
      <EnquiryModal
        open={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
        propertyId={selectedPropertyId}
        enquiryType={enquiryType}
        onSuccess={handleEnquirySuccess}
      />
    </div>
  );
}
