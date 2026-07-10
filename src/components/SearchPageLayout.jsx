"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter, useSearchParams, useParams } from "next/navigation";
import Link from "next/link";
import apiClient, { API_ROUTES } from "@/lib/api";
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

  return (
    <div className="bg-[#f3f4f6]/50 min-h-screen pb-20">
      {/* Breadcrumb Header */}
      <div className="max-w-7xl mx-auto px-4 py-4 text-xs text-zinc-500 font-semibold flex items-center gap-2">
        <Link href="/" className="hover:text-black transition">Home</Link>
        <span>&gt;</span>
        <span className="text-zinc-600">{mode}</span>
        <span>&gt;</span>
        <span className="text-zinc-950 font-bold capitalize">Property for {mode.toLowerCase()} in {city?.name || "Noida"}</span>
      </div>

      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: Filters Sidebar Card */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-zinc-200/80 p-5 shadow-xs space-y-6">
          {/* 0. Listing Type Tab Switcher */}
          <div className="space-y-2">
            <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">Listing Type</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleModeSwitch("Sale")}
                className={`py-2 text-xs font-bold rounded-lg border transition ${
                  mode === "Sale"
                    ? "bg-zinc-950 text-white border-zinc-950"
                    : "bg-white text-zinc-600 border-zinc-200 hover:border-zinc-300"
                }`}
              >
                Buy
              </button>
              <button
                type="button"
                onClick={() => handleModeSwitch("Rent")}
                className={`py-2 text-xs font-bold rounded-lg border transition ${
                  mode === "Rent"
                    ? "bg-zinc-950 text-white border-zinc-950"
                    : "bg-white text-zinc-600 border-zinc-200 hover:border-zinc-300"
                }`}
              >
                Rent
              </button>
            </div>
          </div>

          {/* 1. Budget dropdown selects */}
          <div className="space-y-2">
            <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">Budget</span>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={minPrice}
                onChange={(e) => updateQueryParams({ minPrice: e.target.value })}
                className="w-full h-10 px-2 rounded-lg border border-zinc-200 text-xs font-semibold bg-white outline-none focus:border-black"
              >
                <option value="">Min</option>
                {budgetOptions.filter(o => o.value !== "").map(opt => (
                  <option key={opt.value} value={opt.value}>₹ {opt.label}</option>
                ))}
              </select>

              <select
                value={maxPrice}
                onChange={(e) => updateQueryParams({ maxPrice: e.target.value })}
                className="w-full h-10 px-2 rounded-lg border border-zinc-200 text-xs font-semibold bg-white outline-none focus:border-black"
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
            <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">Building Type</span>
            <div className="grid grid-cols-2 gap-2">
              {["Residential", "Commercial"].map(type => (
                <button
                  key={type}
                  type="button"
                  onClick={() => handleSectorChange(type)}
                  className={`py-2 text-xs font-bold rounded-lg border transition ${
                    sectorType === type
                      ? "bg-amber-500/10 text-amber-800 border-amber-500/30"
                      : "bg-white text-zinc-600 border-zinc-200 hover:border-zinc-300"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* 2b. Localities Checklist */}
          {allLocalities.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-zinc-100">
              <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">Localities</span>
              <div className="flex flex-wrap gap-2 max-h-[150px] overflow-y-auto pr-1">
                {allLocalities.map(loc => {
                  const isSel = localities.includes(loc._id);
                  return (
                    <button
                      key={loc._id}
                      type="button"
                      onClick={() => handleLocalityToggle(loc._id)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition ${
                        isSel
                          ? "bg-zinc-100 text-zinc-900 border-zinc-900"
                          : "bg-white text-zinc-500 border-zinc-200 hover:border-zinc-300"
                      }`}
                    >
                      {isSel ? "✓ " : ""} {loc.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. Property Type List Checkboxes */}
          <div className="space-y-2">
            <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">Property Type</span>
            <div className="flex flex-wrap gap-2">
              {PROPERTY_TYPES[sectorType].map(type => {
                const isSel = propertyTypes.includes(type);
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => handlePropertyTypeToggle(type)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition ${
                      isSel
                        ? "bg-zinc-100 text-zinc-900 border-zinc-900"
                        : "bg-white text-zinc-500 border-zinc-200 hover:border-zinc-300"
                    }`}
                  >
                    {isSel ? "✓ " : ""} {type}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Bedrooms Selectors (only for residential) */}
          {sectorType === "Residential" && (
            <div className="space-y-2">
              <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">Bedrooms</span>
              <div className="grid grid-cols-3 gap-2">
                {BHK_LIST.map(bhkOption => {
                  const isSel = bhks.includes(bhkOption.replace(" BHK", ""));
                  return (
                    <button
                      key={bhkOption}
                      type="button"
                      onClick={() => handleBhkToggle(bhkOption)}
                      className={`py-1.5 rounded-lg border text-[10px] font-bold transition text-center ${
                        isSel
                          ? "bg-zinc-100 text-zinc-900 border-zinc-900"
                          : "bg-white text-zinc-500 border-zinc-200 hover:border-zinc-300"
                      }`}
                    >
                      {isSel ? "✓ " : ""} {bhkOption}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 5. Furnishing Status */}
          <div className="space-y-2 pt-2 border-t border-zinc-100">
            <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">Furnishing Status</span>
            <div className="flex flex-wrap gap-2">
              {["Unfurnished", "Semi-Furnished", "Fully-Furnished"].map(status => {
                const isSel = furnishingStatus === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => handleFurnishingStatusToggle(status)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition ${
                      isSel
                        ? "bg-zinc-100 text-zinc-900 border-zinc-900"
                        : "bg-white text-zinc-500 border-zinc-200 hover:border-zinc-300"
                    }`}
                  >
                    {isSel ? "✓ " : ""} {status}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Property Details Cards List */}
        <div className="lg:col-span-9 space-y-5">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 bg-white border border-zinc-200/80 rounded-2xl">
              <div className="w-10 h-10 border-4 border-zinc-200 border-t-black rounded-full animate-spin"></div>
              <p className="text-zinc-400 font-medium text-xs mt-3">Loading listing matches...</p>
            </div>
          ) : properties.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 border border-zinc-200 text-center py-20">
              <span className="text-5xl mb-4 block">🏡</span>
              <h3 className="text-lg font-bold text-gray-900 mt-4">No properties matching filters</h3>
              <p className="text-gray-500 text-sm mt-1 max-w-sm mx-auto">
                Try widening your price range, toggling property types, or resetting search options.
              </p>
            </div>
          ) : (
            properties.map((prop) => (
              <PropertyCard
                key={prop._id}
                prop={prop}
                onActionClick={handleActionClick}
              />
            ))
          )}
        </div>

      </div>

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
