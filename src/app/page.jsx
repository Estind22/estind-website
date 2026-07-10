"use client";

import React, { useEffect, useState } from "react";
import apiClient, { API_ROUTES } from "@/lib/api";
import { useLocation } from "@/components/LocationContext";
import PropertiesGroup from "@/components/groups/PropertiesGroup";
import ProjectsGroup from "@/components/groups/ProjectsGroup";
import LocalitiesGroup from "@/components/groups/LocalitiesGroup";
import SearchHero from "@/components/SearchHero";
import DownloadApp from "@/components/DownloadApp";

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
    <div className="min-h-screen bg-gray-50/50 pb-20">
      {/* Premium Dark Hero Section */}
      <div
        className="relative z-30 bg-cover bg-center bg-no-repeat min-h-[53vh] sm:min-h-[65vh] flex items-center py-12"
        style={{ backgroundImage: "url('/desktop.png')" }}
      >
        {/* Dark Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-black/35 backdrop-blur-[0.5px]" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full text-white">
          {locationLoading ? (
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-400 bg-emerald-950/40 border border-emerald-500/25 px-3.5 py-1.5 rounded-full backdrop-blur-md">
              <div className="w-3 h-3 border-2 border-emerald-400 border-t-white rounded-full animate-spin" />
              Loading Location...
            </div>
          ) : selectedCity ? (
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-400 bg-emerald-950/40 border border-emerald-500/25 px-3.5 py-1.5 rounded-full backdrop-blur-md">
              EXPLORE {selectedCity.name.toUpperCase()}
            </span>
          ) : (
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-400 bg-emerald-950/40 border border-emerald-500/25 px-3.5 py-1.5 rounded-full backdrop-blur-md">
              EcoVillage Premium
            </span>
          )}

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mt-5 max-w-4xl leading-tight">
            Find Your Dream <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-amber-300">Sanctuary</span>
          </h1>
          <p className="mt-3 text-sm sm:text-base text-gray-300 max-w-3xl leading-relaxed">
            Curated residential luxury properties, villa floor models, and modern plots.
          </p>

          {/* Search form component, only display when location is resolved */}
          {!locationLoading && selectedCity && (
            <SearchHero selectedCity={selectedCity} />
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

        {/* CITIES SECTON: Display all active cities with their images */}
        {!locationLoading && allCities.length > 0 && (
          <div className="mt-20 border-t border-gray-200/80 pt-16">
            <div className="mb-8">
              <h2 className="text-3xl font-black text-gray-900 tracking-tight">Explore Properties in Other Cities</h2>
              <p className="text-gray-500 text-sm mt-2">
                Click on any city to switch your current active region and see matched premium properties and layouts.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {allCities.map((city) => {
                const isActive = city._id === selectedCity?._id;
                return (
                  <div
                    key={city._id}
                    onClick={() => handleCityClick(city)}
                    className={`relative rounded-2xl overflow-hidden aspect-[4/3] cursor-pointer group border-2 transition-all duration-300 ${isActive ? "border-black scale-[1.02] shadow-lg" : "border-transparent hover:scale-[1.01] hover:shadow-md"
                      }`}
                  >
                    {/* City background image */}
                    <img
                      src={city.image || "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600"}
                      alt={city.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />

                    {/* Shadow overlay gradient */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/10" />

                    {/* City info layout */}
                    <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xl">{city.icon || "🏙️"}</span>
                          <h3 className="font-extrabold text-lg tracking-tight">{city.name}</h3>
                        </div>
                        {isActive && (
                          <span className="text-[10px] bg-white text-black px-2 py-0.5 rounded-full font-bold mt-1.5 inline-block uppercase tracking-wider">
                            Active Location
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>

      {/* Full-width screen-edge Mobile App download promotion block */}
      <div className="mt-20">
        <DownloadApp />
      </div>
    </div>
  );
}
