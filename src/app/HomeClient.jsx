"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const activeCity = selectedCity || initialCity;
  const citiesToDisplay = allCities.length > 0 ? allCities : initialCities;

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
            className="relative z-30 bg-cover bg-center bg-no-repeat min-h-[54vh] sm:min-h-[62vh] flex items-center py-12 px-6 sm:px-12 lg:px-16 rounded-2xl sm:rounded-3xl shadow-xl"
            style={{ backgroundImage: "url('/desktop.png')" }}
          >
            <div className="absolute inset-0 rounded-2xl sm:rounded-3xl bg-gradient-to-r from-slate-950/85 via-slate-900/55 to-slate-900/20" />

            <div className="relative z-10 w-full max-w-4xl text-white">
              {activeCity ? (
                <span className="inline-block text-xs font-bold uppercase tracking-widest text-blue-100 bg-[#0028b8]/70 border border-blue-300/30 px-3.5 py-1.5 rounded-full backdrop-blur-md">
                  EXPLORE {activeCity.name.toUpperCase()}
                </span>
              ) : (
                <span className="inline-block text-xs font-bold uppercase tracking-widest text-blue-100 bg-[#0028b8]/70 border border-blue-300/30 px-3.5 py-1.5 rounded-full backdrop-blur-md">
                  Estind Premium
                </span>
              )}

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mt-5 max-w-3xl leading-[1.12]">
                Find Your Dream{" "}
                <span className="italic text-amber-300">Property</span>
              </h1>
              <p className="mt-3.5 text-sm sm:text-base text-slate-200 max-w-xl leading-relaxed font-medium">
                Curated residential luxury properties, villa floor models, modern plots, and trusted home services.
              </p>

              {activeCity && <SearchHero selectedCity={activeCity} />}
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
                      className={`relative aspect-square rounded-2xl overflow-hidden text-left transition-all duration-300 cursor-pointer group ${
                        isActive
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
