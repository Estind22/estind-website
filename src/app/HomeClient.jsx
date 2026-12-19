"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import apiClient, { API_ROUTES } from "@/lib/api";
import { useLocation } from "@/components/LocationContext";
import PropertiesGroup from "@/components/groups/PropertiesGroup";
import ProjectsGroup from "@/components/groups/ProjectsGroup";
import LocalitiesGroup from "@/components/groups/LocalitiesGroup";
import SearchHero from "@/components/SearchHero";
import HomeFaqs from "@/components/HomeFaqs";
import DownloadApp from "@/components/DownloadApp";
import LatestBlogs from "@/components/LatestBlogs";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";


export default function HomeClient({
  initialCity = null,
  initialCities = [],
  initialGroups = [],
}) {
  const { selectedCity, allCities, setShowModal, changeCity } = useLocation();
  const [groups, setGroups] = useState(initialGroups);
  const [banners, setBanners] = useState([]);
  const [activeBannerIdx, setActiveBannerIdx] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const activeCity = selectedCity || initialCity;
  const citiesToDisplay = allCities.length > 0 ? allCities : initialCities;

  useEffect(() => {
    const fetchBanners = async () => {
      try {
        const params = { active: "true" };
        if (activeCity?._id) params.city = activeCity._id;
        const res = await apiClient.get(API_ROUTES.BANNERS, { params });
        const list = res.data?.data || [];
        setBanners(Array.isArray(list) ? list : []);
        setActiveBannerIdx(0);
      } catch (err) {
        console.error("Failed to fetch home banners", err);
        setBanners([]);
      }
    };
    fetchBanners();
  }, [activeCity?._id]);

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setActiveBannerIdx((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [banners.length]);

  useEffect(() => {
    if (!selectedCity?._id) return;
    if (initialCity?._id === selectedCity._id && groups.length > 0) return;

    const fetchCityGroups = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await apiClient.get(API_ROUTES.GROUPS, {
          params: { city: selectedCity._id, active: "true", limit: 100 },
        });
        const groupsData = res.data?.data?.groups || res.data?.data || [];
        setGroups(groupsData);
      } catch (err) {
        console.error("Failed to fetch city groups", err);
        setError("Failed to fetch property collections for this city.");
      } finally {
        setLoading(false);
      }
    };

    fetchCityGroups();
  }, [selectedCity, initialCity?._id]);

  const handleCityClick = (city) => {
    changeCity(city);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-transparent">
      {/* Framed Rounded Hero Section */}
      <section className="bg-transparent">
        <div className="w-full px-4 sm:px-8 lg:px-12 pt-4 sm:pt-6 pb-8">
          <div
            className="relative z-30 min-h-[54vh] sm:min-h-[60vh] flex items-center py-10 sm:py-12 px-6 sm:px-10 lg:px-14 rounded-2xl sm:rounded-3xl shadow-[0_24px_60px_-18px_rgba(0,20,92,0.5)] overflow-hidden bg-gradient-to-br from-[#00145c] via-[#002299] to-[#0b3ec4]"
          >
            {/* Energetic SVG Patterns & Soft Glows */}
            <img
              src="/hero-pattern.svg"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-[0.14]"
            />

            {/* Subtle Deeper Radial Color Glows */}
            <div className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-amber-500/12 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-28 left-1/4 w-96 h-96 rounded-full bg-blue-700/20 blur-3xl" />
            <div className="pointer-events-none absolute top-1/2 -left-20 w-64 h-64 rounded-full bg-indigo-900/35 blur-3xl" />

            {/* Subtle Real-Estate Skyline & 3D Twin Towers Architectural SVG */}
            <img
              src="/hero-skyline.svg"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-auto max-h-[340px] object-contain object-bottom opacity-[0.38]"
            />

            <div className="relative z-10 w-full text-white">
              {banners.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                  {/* Left: Compact Energetic Hero + Search */}
                  <div className="lg:col-span-6">
                    <h1 className="text-3xl sm:text-4xl lg:text-[2.9rem] font-extrabold tracking-tight leading-[1.14]">
                      Find Your
                      <br />
                      Dream Home in{" "}
                      <span className="italic text-amber-300">
                        {activeCity?.name || "Your City"}
                      </span>
                    </h1>
                    <p className="mt-2.5 text-sm text-blue-100 max-w-lg leading-relaxed font-medium">
                      Verified flats, villas, plots, and trusted home services.
                    </p>

                    {activeCity && <SearchHero selectedCity={activeCity} />}
                  </div>

                  {/* Right: Premium Builder Promotion Banner Showcase */}
                  <div className="lg:col-span-6">
                    <div className="space-y-3">
                      <div className="relative w-full aspect-[16/9.5] rounded-2xl overflow-hidden shadow-[0_24px_60px_-15px_rgba(0,15,80,0.45)] group">
                        {/* Direct Horizontal Slide Track (zero black flash) */}
                        <div
                          className="flex w-full h-full transition-transform duration-500 ease-out"
                          style={{ transform: `translateX(-${activeBannerIdx * 100}%)` }}
                        >
                          {banners.map((banner, idx) => {
                            const isExternal = /^https?:\/\//i.test(banner.link || "");
                            const card = (
                              <div className="relative w-full h-full shrink-0">
                                <img
                                  src={banner.image}
                                  alt={banner.title || `Featured Banner ${idx + 1}`}
                                  className="w-full h-full object-cover select-none"
                                  draggable={false}
                                />
                                {(banner.title || banner.link) && (
                                  <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-slate-950/75 via-slate-950/30 to-transparent px-4 pt-10 pb-3.5 flex items-end justify-between gap-3">
                                    <p className="text-sm sm:text-base font-bold text-white line-clamp-1">
                                      {banner.title || ""}
                                    </p>
                                    {banner.link && (
                                      <span className="shrink-0 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-300 text-slate-900 text-xs font-extrabold shadow-sm">
                                        Explore →
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>
                            );

                            if (banner.link) {
                              return isExternal ? (
                                <a
                                  key={banner._id || idx}
                                  href={banner.link}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="block w-full h-full shrink-0"
                                >
                                  {card}
                                </a>
                              ) : (
                                <Link
                                  key={banner._id || idx}
                                  href={banner.link}
                                  className="block w-full h-full shrink-0"
                                >
                                  {card}
                                </Link>
                              );
                            }

                            return (
                              <div key={banner._id || idx} className="w-full h-full shrink-0">
                                {card}
                              </div>
                            );
                          })}
                        </div>

                        {/* Prev / Next arrows for multiple banners */}
                        {banners.length > 1 && (
                          <>
                            <button
                              type="button"
                              aria-label="Previous banner"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setActiveBannerIdx((prev) => (prev - 1 + banners.length) % banners.length);
                              }}
                              className="absolute left-2.5 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-slate-900 shadow-md flex items-center justify-center text-sm font-bold opacity-0 group-hover:opacity-100 transition cursor-pointer"
                            >
                              ‹
                            </button>
                            <button
                              type="button"
                              aria-label="Next banner"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setActiveBannerIdx((prev) => (prev + 1) % banners.length);
                              }}
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-slate-900 shadow-md flex items-center justify-center text-sm font-bold opacity-0 group-hover:opacity-100 transition cursor-pointer"
                            >
                              ›
                            </button>
                          </>
                        )}
                      </div>

                      {banners.length > 1 && (
                        <div className="flex items-center justify-center gap-2">
                          {banners.map((b, idx) => (
                            <button
                              key={b._id || idx}
                              type="button"
                              aria-label={`Show banner ${idx + 1}`}
                              onClick={() => setActiveBannerIdx(idx)}
                              className={`h-2 rounded-full transition-all cursor-pointer ${idx === activeBannerIdx
                                ? "w-7 bg-amber-300 shadow-sm"
                                : "w-2 bg-white/45 hover:bg-white/80"
                                }`}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="w-full max-w-4xl">
                  <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight max-w-3xl leading-[1.14]">
                    Find Your
                    <br />
                    Dream Home in{" "}
                    <span className="italic text-amber-300">
                      {activeCity?.name || "Your City"}
                    </span>
                  </h1>
                  <p className="mt-3 text-sm sm:text-base text-blue-100 max-w-xl leading-relaxed font-medium">
                    Verified flats, villas, plots, and trusted home services.
                  </p>

                  {activeCity && <SearchHero selectedCity={activeCity} />}
                </div>
              )}
            </div>
          </div>

          {/* Clean Editorial Trust & Metrics Bar */}
          <div className="pt-8 pb-2 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            <div className="lg:col-span-4">
              <p className="text-sm sm:text-base font-medium text-slate-500 leading-relaxed max-w-xs">
                Trusted by <span className="font-bold text-slate-900">1,500+</span>{" "}
                homeowners &amp; families across {activeCity?.name || "NCR"}.
              </p>
            </div>

            <div className="lg:col-span-8 grid grid-cols-3 divide-x divide-slate-200/90">
              <div className="pr-4 sm:px-8 first:pl-0">
                <div className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
                  500<span className="text-[#0028b8]">+</span>
                </div>
                <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1">
                  Verified Homes
                </p>
              </div>

              <div className="px-4 sm:px-8">
                <div className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
                  20<span className="text-[#0028b8]">+</span>
                </div>
                <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1">
                  Home &amp; Repair Services
                </p>
              </div>

              <div className="pl-4 sm:px-8">
                <div className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
                  Zero<span className="text-[#0028b8]">.</span>
                </div>
                <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1">
                  Brokerage Hassle
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Groups Area */}
      <div className="w-full px-4 sm:px-8 lg:px-12 mt-12">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="w-10 h-10 border-4 border-blue-100 border-t-[#0028b8] rounded-full animate-spin"></div>
            <p className="text-slate-500 font-semibold text-xs tracking-wide">Loading properties portfolio...</p>
          </div>
        ) : !activeCity ? (
          <div className="text-center py-20 bg-white border border-slate-200 rounded-2xl p-8 max-w-md mx-auto shadow-sm">
            <span className="text-5xl mb-4 block">📍</span>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">No Location Selected</h2>
            <p className="text-slate-500 text-sm mb-6">
              Please select a city to see the curated properties, localities, and active real estate options near you.
            </p>
            <button
              onClick={() => setShowModal(true)}
              className="px-6 py-2.5 rounded-full bg-[#0028b8] text-white hover:bg-[#001f8f] text-xs font-bold transition focus:outline-none cursor-pointer"
            >
              Choose City
            </button>
          </div>
        ) : error ? (
          <div className="p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl mb-6 text-sm">
            {error}
          </div>
        ) : groups.length === 0 ? (
          <div className="text-center py-20 bg-white border border-slate-200 rounded-2xl p-8">
            <span className="text-5xl">🏡</span>
            <h3 className="text-xl font-bold text-slate-900 mt-4">No collections active</h3>
            <p className="text-slate-500 text-sm mt-2 max-w-sm mx-auto">
              We are currently setting up premium listing groups for {activeCity.name}. Please check back shortly.
            </p>
          </div>
        ) : (
          <div className="space-y-12">
            {groups.map((group) => {
              if (group.groupType === "properties") {
                return <PropertiesGroup key={group._id} group={group} />;
              }
              if (group.groupType === "projects") {
                return <ProjectsGroup key={group._id} group={group} />;
              }
              if (group.groupType === "localities") {
                return <LocalitiesGroup key={group._id} group={group} />;
              }
              return null;
            })}
          </div>
        )}
      </div>

      {/* CITIES SECTION: Framed Architectural Dark Navy Showcase */}
      {citiesToDisplay.length > 0 && (
        <section className="mt-16 w-full px-3 sm:px-6 lg:px-10 py-6">
          <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#06133a] via-[#081a4b] to-[#050f2e] text-white px-6 sm:px-10 lg:px-14 py-12 sm:py-16 shadow-2xl shadow-blue-950/20">
            <div
              className="pointer-events-none absolute inset-0 opacity-35"
              style={{
                backgroundImage:
                  "linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)",
                backgroundSize: "48px 48px",
              }}
            />
            <div className="pointer-events-none absolute -top-28 right-10 w-80 h-80 rounded-full bg-[#0028b8]/35 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-28 left-10 w-72 h-72 rounded-full bg-amber-400/10 blur-3xl" />

            <div className="relative z-10">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
                <div className="space-y-2.5">
                  <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
                    Explore <span className="italic text-amber-300">Other Cities</span>
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-5">
                {citiesToDisplay.map((city, idx) => {
                  const isActive = city._id === activeCity?._id;
                  return (
                    <motion.button
                      key={city._id}
                      type="button"
                      initial={{ opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      whileHover={{ y: -6 }}
                      transition={{ duration: 0.35, delay: Math.min(idx * 0.05, 0.25) }}
                      onClick={() => handleCityClick(city)}
                      className={`relative aspect-square rounded-2xl overflow-hidden text-left transition-all duration-300 cursor-pointer group ${isActive
                        ? "ring-2 ring-amber-300 ring-offset-2 ring-offset-[#071642] shadow-xl shadow-black/40"
                        : "border border-white/15 hover:border-amber-300/60 shadow-lg shadow-black/25"
                        }`}
                    >
                      <img
                        src={city.image || "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=400"}
                        alt={`Properties in ${city.name}`}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />

                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent" />

                      {isActive && (
                        <span className="absolute top-2.5 right-2.5 text-[10px] bg-amber-300 text-[#06133a] px-2.5 py-0.5 rounded-full font-black uppercase tracking-wider shadow-sm">
                          Active
                        </span>
                      )}

                      <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-white">
                        <h3 className="font-extrabold text-sm sm:text-base tracking-tight truncate group-hover:text-amber-200 transition-colors">
                          {city.name}
                        </h3>
                        <span className="w-6 h-6 rounded-full bg-white/15 group-hover:bg-amber-300 group-hover:text-[#06133a] flex items-center justify-center transition-all shrink-0">
                          <ArrowForwardIcon sx={{ fontSize: 13 }} />
                        </span>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Home Page FAQs Section */}
      <HomeFaqs />

      {/* Mobile App download promotion block */}
      <DownloadApp />

      {/* Latest blogs section */}
      <LatestBlogs />
    </div>
  );
}
