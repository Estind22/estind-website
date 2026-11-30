"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLocation } from "@/components/LocationContext";
import apiClient, { API_ROUTES } from "@/lib/api";
import { Drawer, IconButton } from "@mui/material";
import FilterListIcon from "@mui/icons-material/FilterList";
import CloseIcon from "@mui/icons-material/Close";

export default function ServicesPage() {
  const router = useRouter();
  const { selectedCity, loading: locationLoading, setShowModal } = useLocation();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Fetch categories (and nested subcategories) filtered by selected city
  useEffect(() => {
    if (!selectedCity?._id) return;

    const fetchServiceData = async () => {
      setLoading(true);
      try {
        const res = await apiClient.get(API_ROUTES.SERVICE_HIERARCHY, {
          params: { city: selectedCity._id }
        });
        const categoriesList = res.data?.data || [];
        setCategories(categoriesList);
        setActiveCategory("ALL");
      } catch (err) {
        console.error("Failed to load services content hierarchy", err);
      } finally {
        setLoading(false);
      }
    };

    fetchServiceData();
  }, [selectedCity]);

  // Navigate to dynamic slug url when subcategory is clicked e.g. /services/bathroom-cleaning-in-noida
  const handleSubcategoryClick = (sub) => {
    if (selectedCity?.slug) {
      router.push(`/services/${sub.slug}-in-${selectedCity.slug}`);
    }
  };

  // Loading state
  if (locationLoading || (loading && selectedCity)) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-24 bg-white">
        <div className="w-12 h-12 border-4 border-blue-100 border-t-[#0028b8] rounded-full animate-spin mb-4" />
        <p className="text-slate-500 font-medium text-sm">Loading home services...</p>
      </div>
    );
  }

  // Location selector fallback prompt
  if (!selectedCity) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center py-24 px-4 bg-[#f8fafc]">
        <span className="text-5xl mb-4">📍</span>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">No Location Selected</h2>
        <p className="text-slate-500 max-w-md mb-6 text-sm">
          Please select a city to view available home cleaning, repair, and maintenance services near you.
        </p>
        <button
          onClick={() => setShowModal(true)}
          className="px-6 py-2.5 rounded-full bg-[#0028b8] text-white hover:bg-[#001f8f] text-sm font-semibold transition cursor-pointer"
        >
          Choose City
        </button>
      </div>
    );
  }

  const normalizedQuery = searchTerm.trim().toLowerCase();
  const visibleCategories = categories
    .filter((cat) => activeCategory === "ALL" || cat._id === activeCategory)
    .map((cat) => {
      const subs = Array.isArray(cat.subcategories) ? cat.subcategories : [];
      if (!normalizedQuery) return cat;
      const catMatches = cat.name?.toLowerCase().includes(normalizedQuery);
      const filteredSubs = catMatches
        ? subs
        : subs.filter((s) => s.name?.toLowerCase().includes(normalizedQuery));
      return { ...cat, subcategories: filteredSubs };
    })
    .filter((cat) => !normalizedQuery || (cat.subcategories && cat.subcategories.length > 0));

  const hasActiveFilter = activeCategory !== "ALL" || searchTerm.trim() !== "";

  const renderFilterBody = () => (
    <>
      {/* Search Input */}
      <div className="space-y-2">
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
          Search
        </span>
        <div className="relative">
          <svg className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35m1.85-5.15a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cleaning, AC, repair..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 bg-[#f8fafc] focus:bg-white text-xs font-semibold text-slate-800 placeholder:text-slate-400 outline-none focus:border-[#0028b8] transition"
          />
        </div>
      </div>

      {/* Category Chips */}
      <div className="space-y-2.5 pt-2 border-t border-slate-100">
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
          Categories
        </span>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveCategory("ALL")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
              activeCategory === "ALL"
                ? "bg-[#0028b8] text-white border-[#0028b8]"
                : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
            }`}
          >
            All Services
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              type="button"
              onClick={() => setActiveCategory(cat._id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                activeCategory === cat._id
                  ? "bg-[#0028b8] text-white border-[#0028b8]"
                  : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>
    </>
  );

  return (
    <div className="bg-gradient-to-br from-[#edf2fa] via-[#f1f5f9] to-[#e6eef9] flex-1 w-full pb-20">
      {/* Top Framed Hero Banner (Matching Homepage Style) */}
      <section className="bg-white border-b border-slate-200/80">
        <div className="w-full px-4 sm:px-8 lg:px-12 pt-4 sm:pt-6 pb-8">
          <div
            className="relative bg-cover bg-center bg-no-repeat min-h-[34vh] sm:min-h-[40vh] flex items-center py-10 px-6 sm:px-12 lg:px-16 rounded-2xl sm:rounded-3xl shadow-xl overflow-hidden"
            style={{ backgroundImage: "url('/hero_bg.png')" }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-900/60 to-slate-900/25" />

            <div className="relative z-10 w-full max-w-3xl text-white">
              <span className="inline-block text-xs font-bold uppercase tracking-widest text-blue-100 bg-[#0028b8]/75 border border-blue-300/30 px-3.5 py-1.5 rounded-full backdrop-blur-md">
                Services in {selectedCity.name}
              </span>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight mt-4 leading-[1.12]">
                Professional{" "}
                <span className="italic text-amber-300">Home Care</span>
              </h1>
              <p className="mt-3 text-sm sm:text-base text-slate-200 max-w-xl leading-relaxed font-medium">
                Book verified home cleaning, AC care, plumbing, painting, carpentry, and repair experts near you in {selectedCity.name}.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content: Left Sidebar (Search + Chips) & Right Services Grid */}
      <div className="w-full px-4 sm:px-8 lg:px-12 pt-8">
        {categories.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center py-16">
            <span className="text-4xl mb-3 block">⚙️</span>
            <h3 className="text-lg font-bold text-slate-900">No Services Available</h3>
            <p className="text-slate-500 text-sm mt-1">
              We haven't launched services in <strong>{selectedCity.name}</strong> yet. Check back soon!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT SIDEBAR (Desktop Only): Search & Category Chips */}
            <aside className="hidden lg:block lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-5 lg:sticky lg:top-24">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <span className="text-sm font-extrabold text-slate-900">Filter Services</span>
                {hasActiveFilter && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchTerm("");
                      setActiveCategory("ALL");
                    }}
                    className="text-xs font-bold text-[#0028b8] hover:underline cursor-pointer"
                  >
                    Reset all
                  </button>
                )}
              </div>

              {renderFilterBody()}
            </aside>

            {/* RIGHT SIDE: Mobile Filter Trigger + Services Grid */}
            <div className="lg:col-span-9 space-y-8">
              {/* Mobile Filter Bar */}
              <div className="flex lg:hidden items-center justify-between gap-3">
                <span className="text-sm font-extrabold text-slate-900">
                  All Categories ({visibleCategories.length})
                </span>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 shadow-xs text-xs font-bold text-slate-800 hover:border-[#0028b8] hover:text-[#0028b8] transition cursor-pointer"
                >
                  <FilterListIcon sx={{ fontSize: 17 }} className="text-[#0028b8]" />
                  <span>Filter Services</span>
                  {hasActiveFilter && <span className="w-2 h-2 rounded-full bg-[#0028b8]" />}
                </button>
              </div>
              {visibleCategories.length === 0 ? (
                <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center py-16">
                  <h3 className="text-base font-bold text-slate-900">
                    No services match &ldquo;{searchTerm}&rdquo;
                  </h3>
                  <p className="text-slate-500 text-xs mt-1">
                    Try searching a different keyword or reset category filters.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchTerm("");
                      setActiveCategory("ALL");
                    }}
                    className="mt-4 px-5 py-2 rounded-full bg-[#0028b8] text-white text-xs font-bold cursor-pointer"
                  >
                    Show All Services
                  </button>
                </div>
              ) : (
                visibleCategories.map((category) => (
                  <section key={category._id} className="space-y-5">
                    {/* Category Header + Signature Divider */}
                    <div>
                      <div className="flex items-center justify-between gap-4 pb-3.5">
                        <div className="flex items-center gap-3.5">
                          {category.image && (
                            <img
                              src={category.image}
                              alt={category.name}
                              className="w-11 h-11 rounded-xl object-cover border border-slate-200 bg-white shrink-0"
                            />
                          )}
                          <div>
                            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                              {category.name}
                            </h2>
                            <p className="text-slate-500 text-xs font-medium mt-0.5">
                              Available in {selectedCity.name}
                            </p>
                          </div>
                        </div>
                        {category.subcategories?.length > 0 && (
                          <span className="text-xs font-bold text-[#0028b8] bg-white border border-slate-200 px-3 py-1 rounded-full shrink-0">
                            {category.subcategories.length} {category.subcategories.length === 1 ? "service" : "services"}
                          </span>
                        )}
                      </div>

                      <div className="relative border-t border-slate-200/90">
                        <span className="absolute -top-[1.5px] left-0 w-9 h-[2.5px] bg-[#0028b8] rounded-full" />
                      </div>
                    </div>

                    {/* Subcategories (Service Cards Grid) */}
                    {category.subcategories && category.subcategories.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                        {category.subcategories.map((sub) => (
                          <div
                            key={sub._id}
                            onClick={() => handleSubcategoryClick(sub)}
                            className="group bg-white rounded-2xl overflow-hidden border border-slate-200/80 hover:shadow-xl hover:border-blue-200 hover:-translate-y-0.5 transition-all duration-300 flex flex-col h-full cursor-pointer"
                          >
                            {/* Image Frame */}
                            <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 shrink-0">
                              <img
                                src={sub.image || "https://images.unsplash.com/photo-1581578731548-c64695cc6952"}
                                alt={sub.name}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                loading="lazy"
                              />
                              <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-sm text-slate-800 text-[10px] font-bold shadow-xs">
                                {selectedCity.name}
                              </span>
                            </div>

                            {/* Info Body */}
                            <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                              <div>
                                <h3 className="text-base font-bold text-slate-900 group-hover:text-[#0028b8] transition-colors line-clamp-1">
                                  {sub.name}
                                </h3>
                                <p className="text-slate-500 text-xs mt-1 line-clamp-2 leading-relaxed">
                                  Professional {sub.name.toLowerCase()} solutions tailored for your space.
                                </p>
                              </div>

                              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                                  Verified Experts
                                </span>
                                <span className="px-3.5 py-1.5 rounded-xl bg-blue-50 text-[#0028b8] group-hover:bg-[#0028b8] group-hover:text-white text-xs font-bold transition-colors flex items-center gap-1">
                                  Explore →
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-slate-400 text-sm italic pl-1">
                        No subcategory variants currently listed under this category.
                      </p>
                    )}
                  </section>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Mobile Filters MUI Drawer */}
      <Drawer
        anchor="left"
        open={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        slotProps={{
          paper: {
            sx: {
              width: "86vw",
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
            <span className="text-base font-extrabold text-slate-900">Filter Services</span>
          </div>
          <div className="flex items-center gap-2">
            {hasActiveFilter && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setActiveCategory("ALL");
                }}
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
          {renderFilterBody()}
        </div>

        <div className="p-4 border-t border-slate-200 bg-white">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(false)}
            className="w-full py-3 rounded-xl bg-[#0028b8] hover:bg-[#001f8f] text-white text-sm font-bold transition cursor-pointer"
          >
            Show Services
          </button>
        </div>
      </Drawer>
    </div>
  );
}
