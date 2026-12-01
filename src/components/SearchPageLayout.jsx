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
import { buildCitySearchPath } from "@/lib/seo";
import { buildProgrammaticSearchPath } from "@/lib/searchSeo";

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

export default function SearchPageLayout({
  mode = "Sale",
  initialCity = null,
  initialLocalities = [],
  initialMatchedLocality = null,
  initialSlugFilters = null,
  initialProperties = null,
  initialIsFallback = false,
  seoHeading = null,
}) {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const { customer, setShowLoginModal } = useAuth();
  const { selectedCity } = useLocation();

  const rawSlug = params?.slug || "";
  const resolvedSlugCity = initialCity?.slug || (rawSlug.split("-in-").pop() || "");
  const initialQueryString = searchParams.toString();
  const prevCitySlugRef = useRef(selectedCity?.slug || null);
  const lastFetchedKeyRef = useRef(
    initialProperties !== null ? `${rawSlug}|${initialQueryString}` : ""
  );

  const [city, setCity] = useState(initialCity);
  const [allLocalities, setAllLocalities] = useState(initialLocalities);
  const [properties, setProperties] = useState(initialProperties || []);
  const [isFallbackResults, setIsFallbackResults] = useState(initialIsFallback);
  const [loading, setLoading] = useState(initialProperties === null);
  const [error, setError] = useState("");
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquiryType, setEnquiryType] = useState("Enquiry");
  const [selectedPropertyId, setSelectedPropertyId] = useState(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const citySlug = city?.slug || resolvedSlugCity;

  // Sync state from query parameters, falling back cleanly to programmatic slug defaults when no query override is set
  const hasQueryOverrides = Array.from(searchParams.keys()).some(
    (k) => String(searchParams.get(k) || "").trim() !== ""
  );
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const sectorType =
    searchParams.get("sectorType") || initialSlugFilters?.sectorType || "Residential";
  const propertyTypes = searchParams.has("propertyType")
    ? (searchParams.get("propertyType") ? searchParams.get("propertyType").split(",") : [])
    : initialSlugFilters?.propertyType
    ? [initialSlugFilters.propertyType]
    : [];
  const bhks = searchParams.has("bhk")
    ? (searchParams.get("bhk") ? searchParams.get("bhk").split(",") : [])
    : initialSlugFilters?.bhk
    ? [String(initialSlugFilters.bhk)]
    : [];
  const localities = searchParams.has("locality")
    ? (searchParams.get("locality") ? searchParams.get("locality").split(",") : [])
    : initialMatchedLocality?._id
    ? [initialMatchedLocality._id]
    : [];
  const furnishingStatus = searchParams.get("furnishingStatus") || "";

  // Update URL search parameters from effective merged state onto canonical city search base route
  const updateQueryParams = (updates) => {
    const merged = {
      minPrice,
      maxPrice,
      sectorType,
      propertyType: propertyTypes,
      bhk: bhks,
      locality: localities,
      furnishingStatus,
      ...updates,
    };

    const nextParams = new URLSearchParams();
    Object.entries(merged).forEach(([key, value]) => {
      if (key === "sectorType" && value === "Residential") return;
      if (
        value === undefined ||
        value === null ||
        value === "" ||
        (Array.isArray(value) && value.length === 0)
      ) {
        return;
      }
      nextParams.set(key, Array.isArray(value) ? value.join(",") : String(value));
    });

    const baseCityPath = buildCitySearchPath(mode, citySlug || "noida");
    const qs = nextParams.toString();
    router.push(qs ? `${baseCityPath}?${qs}` : baseCityPath);
  };

  const handleModeSwitch = (newMode) => {
    if (newMode === mode) return;
    const targetPath = hasQueryOverrides
      ? buildCitySearchPath(newMode, citySlug || "noida")
      : buildProgrammaticSearchPath({
          mode: newMode,
          citySlug: citySlug || "noida",
          localitySlug: initialMatchedLocality?.slug || "",
          bhk: initialSlugFilters?.bhk || "",
          propertyType: initialSlugFilters?.propertyType || "",
          sectorType: initialSlugFilters?.sectorType || "Residential",
        });
    const currentQueryString = window.location.search;
    router.push(`${targetPath}${currentQueryString}`);
  };

  // 1. Resolve city details client-side only if not hydrated from SSR (or slug changed)
  useEffect(() => {
    const locationPart = (rawSlug.split("-in-").pop() || "").toLowerCase();
    const initialSlugLower = initialCity?.slug?.toLowerCase();
    if (
      initialCity &&
      initialSlugLower &&
      (locationPart === initialSlugLower || locationPart.endsWith(`-${initialSlugLower}`))
    ) {
      setCity(initialCity);
      return;
    }

    if (!locationPart) {
      setError("City details missing in path.");
      setLoading(false);
      return;
    }

    const loadCityAndData = async () => {
      try {
        const cityRes = await apiClient.get(API_ROUTES.CITY_BY_SLUG(locationPart));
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
  }, [rawSlug, initialCity]);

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
        const targetBase = buildCitySearchPath(mode, nextSlug);
        const nextParams = new URLSearchParams(window.location.search);
        nextParams.delete("locality");
        const qs = nextParams.toString();
        router.push(qs ? `${targetBase}?${qs}` : targetBase);
      }
    }
  }, [selectedCity?.slug, citySlug, mode, router]);

  // 1b. Load active localities in selected city if not hydrated by SSR
  useEffect(() => {
    if (!city?._id) return;
    if (initialCity?._id === city._id && initialLocalities.length > 0) {
      setAllLocalities(initialLocalities);
      return;
    }
    const fetchLocalities = async () => {
      try {
        const res = await apiClient.get("/localities", { params: { city: city._id, active: true } });
        setAllLocalities(res.data?.data?.localities || res.data?.data || []);
      } catch (err) {
        console.error("Failed to load localities for search sidebar", err);
      }
    };
    fetchLocalities();
  }, [city, initialCity?._id, initialLocalities]);

  // 2. Fetch properties matching active query/path filters (skips duplicate initial call when SSR data already matches)
  useEffect(() => {
    if (!city?._id) return;

    const currentFetchKey = `${rawSlug}|${searchParams.toString()}`;
    if (lastFetchedKeyRef.current === currentFetchKey && initialProperties !== null) {
      return;
    }
    lastFetchedKeyRef.current = currentFetchKey;

    const fetchFilteredProperties = async () => {
      setLoading(true);
      try {
        const res = await apiClient.get("/properties", {
          params: {
            city: city._id,
            listingType: mode,
            active: "true",
            limit: 36,
            sectorType,
            locality: localities.length > 0 ? localities.join(",") : undefined,
            propertyType: propertyTypes.length > 0 ? propertyTypes.join(",") : undefined,
            bhk: bhks.length > 0 ? bhks.map((b) => b.replace(" BHK", "")).join(",") : undefined,
            minPrice: minPrice || undefined,
            maxPrice: maxPrice || undefined,
            furnishingStatus: furnishingStatus || undefined,
          },
        });
        const matched = res.data?.data?.properties || [];

        if (matched.length > 0) {
          setProperties(matched);
          setIsFallbackResults(false);
        } else {
          const modeFallbackRes = await apiClient.get("/properties", {
            params: { city: city._id, listingType: mode, active: "true", limit: 36 },
          });
          let fallbackList = modeFallbackRes.data?.data?.properties || [];

          if (fallbackList.length === 0) {
            const cityFallbackRes = await apiClient.get("/properties", {
              params: { city: city._id, active: "true", limit: 36 },
            });
            fallbackList = cityFallbackRes.data?.data?.properties || [];
          }

          setProperties(fallbackList);
          setIsFallbackResults(fallbackList.length > 0);
        }
      } catch (err) {
        console.error("Failed to load search properties", err);
      } finally {
        setLoading(false);
      }
    };

    fetchFilteredProperties();
  }, [city, rawSlug, mode, minPrice, maxPrice, sectorType, furnishingStatus, searchParams]);

  // Filters Event Handlers
  const handleSectorChange = (val) => {
    updateQueryParams({
      sectorType: val,
      propertyType: [],
      bhk: val === "Commercial" ? [] : bhks,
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

  const activeFilterCount =
    (minPrice ? 1 : 0) +
    (maxPrice ? 1 : 0) +
    (sectorType !== "Residential" ? 1 : 0) +
    propertyTypes.length +
    bhks.length +
    localities.length +
    (furnishingStatus ? 1 : 0);

  const hasActiveFilters = activeFilterCount > 0;

  const handleResetFilters = () => {
    router.push(buildCitySearchPath(mode, citySlug || "noida"));
  };

  const renderFiltersHeader = () => (
    <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
      <div className="flex items-center gap-2">
        <span className="w-7 h-7 rounded-lg bg-blue-50 text-[#0028b8] flex items-center justify-center">
          <FilterListIcon sx={{ fontSize: 16 }} />
        </span>
        <span className="text-sm font-extrabold text-slate-900">Filters</span>
        {hasActiveFilters && (
          <span className="px-2 py-0.5 rounded-full bg-[#0028b8] text-white text-[10px] font-bold">
            {activeFilterCount}
          </span>
        )}
      </div>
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

  const renderFiltersBody = () => (
    <div className="space-y-5">
      {/* 0. Listing Type Segmented Switcher */}
      <div className="space-y-2">
        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
          Looking To
        </span>
        <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100/90 border border-slate-200/70 gap-1">
          {["Sale", "Rent"].map((target) => {
            const isActive = mode === target;
            return (
              <button
                key={target}
                type="button"
                onClick={() => handleModeSwitch(target)}
                className={`py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
                  isActive
                    ? "bg-[#0028b8] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {target === "Sale" ? "Buy" : "Rent"}
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. Budget Range */}
      <div className="space-y-2 pt-3 border-t border-slate-100">
        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
          Budget Range
        </span>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <span className="text-[10px] font-semibold text-slate-400 block mb-1">Min</span>
            <select
              value={minPrice}
              onChange={(e) => updateQueryParams({ minPrice: e.target.value })}
              className="w-full h-9 px-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-[#f8fafc] focus:bg-white outline-none focus:border-[#0028b8] text-slate-800 transition"
            >
              <option value="">Any Min</option>
              {budgetOptions.filter((o) => o.value !== "").map((opt) => (
                <option key={opt.value} value={opt.value}>
                  ₹ {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="text-[10px] font-semibold text-slate-400 block mb-1">Max</span>
            <select
              value={maxPrice}
              onChange={(e) => updateQueryParams({ maxPrice: e.target.value })}
              className="w-full h-9 px-2.5 rounded-xl border border-slate-200 text-xs font-semibold bg-[#f8fafc] focus:bg-white outline-none focus:border-[#0028b8] text-slate-800 transition"
            >
              <option value="">Any Max</option>
              {budgetOptions.filter((o) => o.value !== "").map((opt) => (
                <option key={opt.value} value={opt.value}>
                  ₹ {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 2. Sector Type Segmented Switcher */}
      <div className="space-y-2 pt-3 border-t border-slate-100">
        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
          Sector Type
        </span>
        <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100/90 border border-slate-200/70 gap-1">
          {["Residential", "Commercial"].map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => handleSectorChange(type)}
              className={`py-2 text-xs font-bold rounded-lg transition cursor-pointer ${
                sectorType === type
                  ? "bg-white text-[#0028b8] shadow-xs border border-blue-100"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* 2b. Localities Checklist */}
      {allLocalities.length > 0 && (
        <div className="space-y-2 pt-3 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
              Localities
            </span>
            {localities.length > 0 && (
              <span className="text-[10px] font-bold text-[#0028b8]">
                {localities.length} selected
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5 max-h-[156px] overflow-y-auto pr-1">
            {allLocalities.map((loc) => {
              const isSel = localities.includes(loc._id);
              return (
                <button
                  key={loc._id}
                  type="button"
                  onClick={() => handleLocalityToggle(loc._id)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition cursor-pointer ${
                    isSel
                      ? "bg-blue-50 text-[#0028b8] border-[#0028b8]"
                      : "bg-[#f8fafc] text-slate-600 border-slate-200/80 hover:border-slate-300 hover:bg-white"
                  }`}
                >
                  {loc.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. Property Type Pills */}
      <div className="space-y-2 pt-3 border-t border-slate-100">
        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
          Property Type
        </span>
        <div className="flex flex-wrap gap-1.5">
          {(PROPERTY_TYPES[sectorType] || PROPERTY_TYPES.Residential).map((type) => {
            const isSel = propertyTypes.includes(type);
            return (
              <button
                key={type}
                type="button"
                onClick={() => handlePropertyTypeToggle(type)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition cursor-pointer ${
                  isSel
                    ? "bg-blue-50 text-[#0028b8] border-[#0028b8]"
                    : "bg-[#f8fafc] text-slate-600 border-slate-200/80 hover:border-slate-300 hover:bg-white"
                }`}
              >
                {type}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Bedrooms (only for Residential) */}
      {sectorType === "Residential" && (
        <div className="space-y-2 pt-3 border-t border-slate-100">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
            Bedrooms (BHK)
          </span>
          <div className="flex flex-wrap gap-1.5">
            {BHK_LIST.map((bhkOption) => {
              const isSel = bhks.includes(bhkOption.replace(" BHK", ""));
              return (
                <button
                  key={bhkOption}
                  type="button"
                  onClick={() => handleBhkToggle(bhkOption)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition cursor-pointer ${
                    isSel
                      ? "bg-blue-50 text-[#0028b8] border-[#0028b8]"
                      : "bg-[#f8fafc] text-slate-600 border-slate-200/80 hover:border-slate-300 hover:bg-white"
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
      <div className="space-y-2 pt-3 border-t border-slate-100">
        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
          Furnishing Status
        </span>
        <div className="flex flex-wrap gap-1.5">
          {["Unfurnished", "Semi-Furnished", "Fully-Furnished"].map((status) => {
            const isSel = furnishingStatus === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => handleFurnishingStatusToggle(status)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition cursor-pointer ${
                  isSel
                    ? "bg-blue-50 text-[#0028b8] border-[#0028b8]"
                    : "bg-[#f8fafc] text-slate-600 border-slate-200/80 hover:border-slate-300 hover:bg-white"
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  const oppositeMode = mode === "Sale" ? "Rent" : "Sale";
  const isCustomHeading = seoHeading && !hasQueryOverrides;
  const headingLead = isCustomHeading
    ? seoHeading.headingText
    : `Homes ${mode === "Sale" ? "for Sale" : "for Rent"} in`;
  const headingPlace = isCustomHeading
    ? seoHeading.placeLabel
    : city?.name || "Noida";
  const localitySlugForLinks = !hasQueryOverrides ? initialMatchedLocality?.slug || "" : "";

  return (
    <div className="bg-transparent min-h-screen pb-20 w-full">
      {/* Breadcrumb Header */}
      <nav
        aria-label="Breadcrumb"
        className="w-full px-4 sm:px-8 lg:px-12 pt-5 pb-3 text-xs text-slate-500 font-semibold flex flex-wrap items-center gap-2"
      >
        <Link href="/" className="hover:text-[#0028b8] transition">Home</Link>
        <span>&gt;</span>
        <Link href={buildCitySearchPath(mode, citySlug || "noida")} className="text-slate-600 hover:text-[#0028b8] transition">
          {mode} in {city?.name || "Noida"}
        </Link>
        <span>&gt;</span>
        <span className="text-slate-900 font-bold">
          {headingLead} {headingPlace}
        </span>
      </nav>

      <div className="w-full px-4 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-2">

        {/* LEFT COLUMN (Desktop Only): Clean Filters Sidebar Card */}
        <aside className="hidden lg:block lg:col-span-3 bg-white/95 backdrop-blur-xs rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-5 lg:sticky lg:top-24">
          {renderFiltersHeader()}
          {renderFiltersBody()}
        </aside>

        {/* RIGHT COLUMN: Heading + Mobile Filter Trigger + 3-Column Property Grid */}
        <div className="lg:col-span-9 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {headingLead}{" "}
                <span className="text-[#0028b8]">{headingPlace}</span>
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
            <div className="flex flex-col items-center justify-center py-24 bg-white/80 backdrop-blur-xs border border-slate-200/80 rounded-2xl">
              <div className="w-10 h-10 border-4 border-blue-100 border-t-[#0028b8] rounded-full animate-spin"></div>
              <p className="text-slate-500 font-medium text-xs mt-3">Loading listing matches...</p>
            </div>
          ) : properties.length === 0 ? (
            <div className="bg-white/85 backdrop-blur-xs rounded-2xl p-10 border border-slate-200 text-center py-20">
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
            <>
              {isFallbackResults && (
                <div className="rounded-xl bg-blue-50/90 border border-blue-200/80 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-slate-700">
                  <span>
                    No exact match for current filters — showing other verified properties in{" "}
                    <strong className="text-[#0028b8]">{city?.name || "this city"}</strong>.
                  </span>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="text-xs font-bold text-[#0028b8] hover:underline cursor-pointer shrink-0"
                    >
                      Reset Filters
                    </button>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {properties.map((prop) => (
                  <PropertyCard
                    key={prop._id}
                    prop={prop}
                    onActionClick={handleActionClick}
                  />
                ))}
              </div>
            </>
          )}

          {/* Crawlable Internal Links Strip for SEO Discovery */}
          {city?.slug && (
            <section className="mt-10 pt-8 border-t border-slate-200/80 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
                  Popular Searches &amp; Localities in{" "}
                  <span className="text-[#0028b8]">{city.name}</span>
                </h2>
                <Link
                  href={buildProgrammaticSearchPath({
                    mode: oppositeMode,
                    citySlug: city.slug,
                    localitySlug: localitySlugForLinks,
                  })}
                  className="text-xs font-bold text-[#0028b8] hover:underline"
                >
                  Explore Properties for {oppositeMode} in {initialMatchedLocality?.name || city.name} →
                </Link>
              </div>

              <div className="flex flex-wrap gap-2">
                {[2, 3, 4].map((b) => (
                  <Link
                    key={`bhk-${b}`}
                    href={buildProgrammaticSearchPath({
                      mode,
                      citySlug: city.slug,
                      localitySlug: localitySlugForLinks,
                      bhk: b,
                      propertyType: "Apartment",
                    })}
                    className="px-3.5 py-1.5 rounded-full bg-white border border-slate-200/90 hover:border-[#0028b8] hover:text-[#0028b8] text-xs font-semibold text-slate-700 transition"
                  >
                    {b} BHK Flats for {mode} in {initialMatchedLocality?.name || city.name}
                  </Link>
                ))}
                <Link
                  href={buildProgrammaticSearchPath({
                    mode,
                    citySlug: city.slug,
                    localitySlug: localitySlugForLinks,
                    propertyType: "Builder Floor",
                  })}
                  className="px-3.5 py-1.5 rounded-full bg-white border border-slate-200/90 hover:border-[#0028b8] hover:text-[#0028b8] text-xs font-semibold text-slate-700 transition"
                >
                  Builder Floors for {mode} in {initialMatchedLocality?.name || city.name}
                </Link>
                {allLocalities.slice(0, 12).map((loc) => (
                  <Link
                    key={loc._id}
                    href={buildProgrammaticSearchPath({
                      mode,
                      citySlug: city.slug,
                      localitySlug: loc.slug,
                    })}
                    className={`px-3.5 py-1.5 rounded-full border text-xs font-semibold transition ${
                      initialMatchedLocality?._id === loc._id
                        ? "bg-blue-50 border-[#0028b8] text-[#0028b8]"
                        : "bg-white border-slate-200/90 hover:border-[#0028b8] hover:text-[#0028b8] text-slate-700"
                    }`}
                  >
                    Properties in {loc.name}, {city.name}
                  </Link>
                ))}
              </div>
            </section>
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
            {hasActiveFilters && (
              <span className="px-2 py-0.5 rounded-full bg-[#0028b8] text-white text-[10px] font-bold">
                {activeFilterCount}
              </span>
            )}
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

        <div className="flex-1 overflow-y-auto p-5">
          {renderFiltersBody()}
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
