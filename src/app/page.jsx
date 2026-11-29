"use client";

import React, { useEffect, useState } from "react";
import apiClient, { API_ROUTES } from "@/lib/api";
import { useLocation } from "@/components/LocationContext";
import PropertiesGroup from "@/components/groups/PropertiesGroup";
import ProjectsGroup from "@/components/groups/ProjectsGroup";
import LocalitiesGroup from "@/components/groups/LocalitiesGroup";
import SearchHero from "@/components/SearchHero";
import DownloadApp from "@/components/DownloadApp";
import LatestBlogs from "@/components/LatestBlogs";

export default function Home() {
  const { selectedCity, allCities, loading: locationLoading, setShowModal, changeCity } = useLocation();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCityGroups = async () => {
      if (!selectedCity?._id) return;

      setLoading(true);
      setError(null);
      try {
        const res = await apiClient.get(API_ROUTES.GROUPS, {
          params: { city: selectedCity._id, active: "true", limit: 100 }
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

    if (selectedCity?._id) {
      fetchCityGroups();
    }
  }, [selectedCity]);


  const handleCityClick = (city) => {
    changeCity(city);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      {/* Framed Rounded Hero Section (Reference-inspired Light Blue & White Layout) */}
      <section className="bg-white border-b border-slate-100">
        <div className="w-full px-4 sm:px-8 lg:px-12 pt-4 sm:pt-6 pb-8">
          <div
            className="relative z-30 bg-cover bg-center bg-no-repeat min-h-[54vh] sm:min-h-[62vh] flex items-center py-12 px-6 sm:px-12 lg:px-16 rounded-2xl sm:rounded-3xl shadow-xl"
            style={{ backgroundImage: "url('/desktop.png')" }}
          >
            {/* Rounded Background Overlay */}
            <div className="absolute inset-0 rounded-2xl sm:rounded-3xl bg-gradient-to-r from-slate-950/85 via-slate-900/55 to-slate-900/20" />

            <div className="relative z-10 w-full max-w-4xl text-white">
              {locationLoading ? (
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-200 bg-[#0028b8]/60 border border-blue-400/30 px-3.5 py-1.5 rounded-full backdrop-blur-md">
                  <div className="w-3 h-3 border-2 border-blue-200 border-t-white rounded-full animate-spin" />
                  Loading Location...
                </div>
              ) : selectedCity ? (
                <span className="inline-block text-xs font-bold uppercase tracking-widest text-blue-100 bg-[#0028b8]/70 border border-blue-300/30 px-3.5 py-1.5 rounded-full backdrop-blur-md">
                  EXPLORE {selectedCity.name.toUpperCase()}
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

              {/* Search form component, only display when location is resolved */}
              {!locationLoading && selectedCity && (
                <SearchHero selectedCity={selectedCity} />
              )}
            </div>
          </div>

          {/* Trust & Stats Strip (Blue & White Theme) */}
          <div className="max-w-4xl mx-auto pt-8 pb-2 text-center">
            <div className="inline-flex items-center gap-2.5 text-xs font-bold tracking-widest uppercase text-slate-700 mb-6">
              <span className="w-2 h-2 rounded-full bg-[#0028b8]" />
              <span>1,500+ Homeowners &amp; Families Trust</span>
              <span className="text-[#0028b8] font-extrabold">Estind</span>
            </div>

            <div className="grid grid-cols-3 gap-4 sm:gap-10 max-w-2xl mx-auto">
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  500+ <span className="text-xs sm:text-sm font-bold text-[#0028b8]">homes</span>
                </div>
                <p className="text-[10px] sm:text-xs font-semibold text-slate-400 uppercase tracking-wider mt-1">
                  Verified Listings
                </p>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  20+ <span className="text-xs sm:text-sm font-bold text-[#0028b8]">services</span>
                </div>
                <p className="text-[10px] sm:text-xs font-semibold text-slate-400 uppercase tracking-wider mt-1">
                  Home &amp; Repair Experts
                </p>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  Zero <span className="text-xs sm:text-sm font-bold text-[#0028b8]">hassle</span>
                </div>
                <p className="text-[10px] sm:text-xs font-semibold text-slate-400 uppercase tracking-wider mt-1">
                  Direct Bookings
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Groups Area */}
      <div className="w-full px-4 sm:px-8 lg:px-12 mt-12">
        {locationLoading || loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="w-10 h-10 border-4 border-blue-100 border-t-[#0028b8] rounded-full animate-spin"></div>
            <p className="text-slate-500 font-semibold text-xs tracking-wide">Loading properties portfolio...</p>
          </div>
        ) : !selectedCity ? (
          /* Manual Location Selector fallback */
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
              We are currently setting up premium listing groups for {selectedCity.name}. Please check back shortly.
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

        {/* Main Groups Area End */}
      </div>

      {/* CITIES SECTION: Compact City Switcher Options */}
      {!locationLoading && allCities.length > 0 && (
        <section className="mt-16 bg-white border-t border-slate-200/80 py-12">
          <div className="w-full px-4 sm:px-8 lg:px-12">
            <div className="mb-6">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Explore <span className="text-[#0028b8]">Other Cities</span>
              </h2>
              <p className="text-slate-500 text-sm mt-1">
                Switch your active city to discover properties and services available there.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-5">
              {allCities.map((city) => {
                const isActive = city._id === selectedCity?._id;
                return (
                  <button
                    key={city._id}
                    type="button"
                    onClick={() => handleCityClick(city)}
                    className={`relative aspect-square rounded-2xl overflow-hidden text-left transition-all duration-300 cursor-pointer group ${isActive
                        ? "ring-2 ring-[#0028b8] ring-offset-2 shadow-lg"
                        : "border border-slate-200/80 hover:shadow-xl hover:-translate-y-1"
                      }`}
                  >
                    <img
                      src={city.image || "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=400"}
                      alt={city.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />

                    {/* Subtle bottom gradient so image remains the highlight */}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/10 to-transparent" />

                    {/* Active badge at top-right */}
                    {isActive && (
                      <span className="absolute top-2.5 right-2.5 text-[10px] bg-[#0028b8] text-white px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider shadow-sm">
                        Active
                      </span>
                    )}

                    {/* City name at bottom */}
                    <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-white">
                      <h3 className="font-bold text-sm sm:text-base tracking-tight truncate">{city.name}</h3>
                      <span className="text-xs text-white/80 group-hover:text-white group-hover:translate-x-0.5 transition-all">
                        →
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Mobile App download promotion block */}
      <DownloadApp />

      {/* Latest blogs section */}
      <LatestBlogs />
    </div>
  );
}
