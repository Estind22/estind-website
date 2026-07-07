"use client";

import React, { useEffect, useState } from "react";
import apiClient, { API_ROUTES } from "@/lib/api";
import { useLocation } from "@/components/LocationContext";
import PropertiesGroup from "@/components/groups/PropertiesGroup";
import ProjectsGroup from "@/components/groups/ProjectsGroup";
import LocalitiesGroup from "@/components/groups/LocalitiesGroup";

export default function Home() {
  const { selectedCity, loading: locationLoading } = useLocation();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Search form states
  const [searchTab, setSearchTab] = useState("Buy"); // Buy or Rent
  const [searchQuery, setSearchQuery] = useState("");
  const [propertyType, setPropertyType] = useState("");
  const [bhk, setBhk] = useState("");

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

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    alert(`Searching for properties to ${searchTab} in ${selectedCity?.name} matching query: "${searchQuery}", Type: "${propertyType}", BHK: "${bhk}"`);
  };

  // Loading state
  if (locationLoading || loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <div className="w-12 h-12 border-4 border-gray-200 border-t-black rounded-full animate-spin"></div>
        <p className="text-gray-500 font-semibold text-sm">Loading properties portfolio...</p>
      </div>
    );
  }

  // No Selected City context
  if (!selectedCity) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight sm:text-4xl">
          Welcome to EcoVillage
        </h2>
        <p className="mt-4 text-lg text-gray-500">
          Please select a city to see the curated properties, localities, and active real estate options.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50 pb-20">

      {/* Premium Dark Hero Section */}
      <div
        className="relative bg-cover bg-center bg-no-repeat min-h-[60vh] sm:min-h-[65vh] flex items-center"
        style={{ backgroundImage: "url('/hero_bg.png')" }}
      >
        {/* Dark Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/70 to-transparent backdrop-blur-[1px]" />

        <div className="relative max-w-6xl mx-auto px-4 w-full py-16 sm:py-24 text-white">
          <span className="text-xs sm:text-sm font-bold uppercase tracking-widest text-gray-400 bg-white/10 backdrop-blur-md px-3.5 py-1.5 rounded-full">
            EXPLORE {selectedCity.name.toUpperCase()}
          </span>
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight mt-6 max-w-2xl leading-tight">
            Find Your Dream <span className="text-gray-300">Sanctuary</span>
          </h1>
          <p className="mt-4 text-base sm:text-lg text-gray-300 max-w-xl">
            curated residential luxury properties, villa floor models, and modern plots in {selectedCity.name}.
          </p>

          {/* Real Estate Search Form */}
          <div className="mt-8 max-w-3xl bg-white/10 backdrop-blur-lg border border-white/10 rounded-2xl p-4 sm:p-5 shadow-2xl">
            {/* Tabs selector */}
            <div className="flex gap-2 mb-4">
              <button
                type="button"
                onClick={() => setSearchTab("Buy")}
                className={`px-4 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition ${searchTab === "Buy"
                    ? "bg-white text-black"
                    : "bg-white/10 text-white hover:bg-white/20"
                  }`}
              >
                Buy Properties
              </button>
              <button
                type="button"
                onClick={() => setSearchTab("Rent")}
                className={`px-4 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition ${searchTab === "Rent"
                    ? "bg-white text-black"
                    : "bg-white/10 text-white hover:bg-white/20"
                  }`}
              >
                Rent Properties
              </button>
            </div>

            {/* Search Box inputs row */}
            <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div className="md:col-span-2">
                <input
                  type="text"
                  placeholder="Search localities, projects or property title..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-11 px-4 rounded-xl text-black text-sm bg-white border border-gray-200 outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              <div>
                <select
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl text-gray-700 text-sm bg-white border border-gray-200 outline-none focus:ring-2 focus:ring-black"
                >
                  <option value="">Property Type</option>
                  <option value="Apartment">Apartment</option>
                  <option value="Builder Floor">Builder Floor</option>
                  <option value="Independent House">Independent House</option>
                  <option value="Villa">Villa</option>
                  <option value="Plot">Plot</option>
                </select>
              </div>

              <div>
                <button
                  type="submit"
                  className="w-full h-11 rounded-xl bg-black text-white hover:bg-neutral-900 transition font-bold text-sm"
                >
                  Search
                </button>
              </div>
            </form>
          </div>

        </div>
      </div>

      {/* Dynamic City Groups List */}
      <div className="max-w-7xl mx-auto px-4 mt-12">
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl mb-6 text-sm">
            {error}
          </div>
        )}

        {groups.length === 0 ? (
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
