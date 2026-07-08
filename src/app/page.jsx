"use client";

import React, { useEffect, useState } from "react";
import apiClient, { API_ROUTES } from "@/lib/api";
import { useLocation } from "@/components/LocationContext";
import PropertiesGroup from "@/components/groups/PropertiesGroup";
import ProjectsGroup from "@/components/groups/ProjectsGroup";
import LocalitiesGroup from "@/components/groups/LocalitiesGroup";
import SearchHero from "@/components/SearchHero";

export default function Home() {
  const { selectedCity, loading: locationLoading, setShowModal } = useLocation();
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

  const handleSearchSubmit = (searchParams) => {
    alert(
      `Searching for properties to ${searchParams.searchTab} in ${selectedCity?.name || "selected city"} matching query: "${searchParams.searchQuery}", Type: "${searchParams.propertyType}"`
    );
  };

  return (
    <div className="min-h-screen bg-gray-50/50 pb-20">
      {/* Premium Dark Hero Section (Always Static/Visible) */}
      <div
        className="relative z-30 bg-cover bg-center bg-no-repeat min-h-[60vh] sm:min-h-[65vh] flex items-center"
        style={{ backgroundImage: "url('/hero_bg.png')" }}
      >
        {/* Dark Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/70 to-transparent backdrop-blur-[1px]" />

        <div className="relative max-w-6xl mx-auto px-4 w-full py-16 sm:py-24 text-white">
          {locationLoading ? (
            <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold uppercase tracking-widest text-gray-400 bg-white/10 backdrop-blur-md px-3.5 py-1.5 rounded-full">
              <div className="w-3 h-3 border-2 border-gray-400 border-t-white rounded-full animate-spin" />
              Loading Location...
            </div>
          ) : selectedCity ? (
            <span className="text-xs sm:text-sm font-bold uppercase tracking-widest text-gray-400 bg-white/10 backdrop-blur-md px-3.5 py-1.5 rounded-full">
              EXPLORE {selectedCity.name.toUpperCase()}
            </span>
          ) : (
            <span className="text-xs sm:text-sm font-bold uppercase tracking-widest text-gray-400 bg-white/10 backdrop-blur-md px-3.5 py-1.5 rounded-full">
              EcoVillage Premium
            </span>
          )}

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight mt-6 max-w-2xl leading-tight">
            Find Your Dream <span className="text-gray-300">Sanctuary</span>
          </h1>
          <p className="mt-4 text-base sm:text-lg text-gray-300 max-w-xl">
            Curated residential luxury properties, villa floor models, and modern plots.
          </p>

          {/* Search form component, only display when location is resolved */}
          {!locationLoading && selectedCity && (
            <SearchHero selectedCity={selectedCity} onSearch={handleSearchSubmit} />
          )}
        </div>
      </div>

      {/* Main Groups Area */}
      <div className="max-w-7xl mx-auto px-4 mt-12">
        {locationLoading || loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="w-10 h-10 border-4 border-gray-200 border-t-black rounded-full animate-spin"></div>
            <p className="text-gray-500 font-semibold text-xs tracking-wide">Loading properties portfolio...</p>
          </div>
        ) : !selectedCity ? (
          /* Manual Location Selector fallback */
          <div className="text-center py-20 bg-white border border-gray-200 rounded-2xl p-8 max-w-md mx-auto shadow-sm">
            <span className="text-5xl mb-4 block">📍</span>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">No Location Selected</h2>
            <p className="text-gray-500 text-sm mb-6">
              Please select a city to see the curated properties, localities, and active real estate options near you.
            </p>
            <button
              onClick={() => setShowModal(true)}
              className="px-6 py-2.5 rounded-full bg-black text-white hover:bg-zinc-800 text-xs font-bold transition focus:outline-none"
            >
              Choose City
            </button>
          </div>
        ) : error ? (
          <div className="p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl mb-6 text-sm">
            {error}
          </div>
        ) : groups.length === 0 ? (
          <div className="text-center py-20 bg-white border border-gray-200 rounded-2xl p-8">
            <span className="text-5xl">🏡</span>
            <h3 className="text-xl font-bold text-gray-900 mt-4">No collections active</h3>
            <p className="text-gray-500 text-sm mt-2 max-w-sm mx-auto">
              We are currently setting up premium listing groups for {selectedCity.name}. Please check back shortly.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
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
    </div>
  );
}
