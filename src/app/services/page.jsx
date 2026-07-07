"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLocation } from "@/components/LocationContext";
import apiClient, { API_ROUTES } from "@/lib/api";

export default function ServicesPage() {
  const router = useRouter();
  const { selectedCity, loading: locationLoading, setShowModal } = useLocation();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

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
      <div className="flex-1 flex flex-col items-center justify-center py-20">
        <div className="w-12 h-12 border-4 border-black/20 border-t-black rounded-full animate-spin mb-4" />
        <p className="text-gray-500 font-medium">Loading premium services...</p>
      </div>
    );
  }

  // Location selector fallback prompt
  if (!selectedCity) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center py-20 px-4">
        <span className="text-5xl mb-4">📍</span>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">No Location Selected</h2>
        <p className="text-gray-500 max-w-md mb-6">
          Please select a city to view available luxury architectural, repair, and cleaning services.
        </p>
        <button
          onClick={() => setShowModal(true)}
          className="px-6 py-2.5 rounded-full bg-black text-white hover:bg-zinc-800 text-sm font-semibold transition"
        >
          Choose City
        </button>
      </div>
    );
  }

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex-1 w-full">
      <div className="mb-10 text-center sm:text-left">
        <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest block mb-1">
          Our Services in {selectedCity.name}
        </span>
        <h1 className="text-4xl sm:text-5xl font-black text-gray-900 tracking-tight">
          Professional Home Care
        </h1>
        <p className="text-gray-500 text-base max-w-2xl mt-2">
          Discover handpicked premium maintenance, AC care, painting, carpentry, and interior designs near you.
        </p>
      </div>

      {categories.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 border border-zinc-200 text-center py-16">
          <span className="text-4xl mb-3 block">⚙️</span>
          <h3 className="text-lg font-bold text-gray-800">No Services Available</h3>
          <p className="text-gray-500 text-sm mt-1">
            We haven't launched services in <strong>{selectedCity.name}</strong> yet. Check back soon!
          </p>
        </div>
      ) : (
        <div className="space-y-16">
          {categories.map((category) => (
            <div key={category._id} className="space-y-6">
              {/* Category Header */}
              <div className="flex items-center gap-4 border-b border-zinc-200 pb-4">
                {category.image && (
                  <img
                    src={category.image}
                    alt={category.name}
                    className="w-12 h-12 rounded-xl object-cover border border-zinc-200"
                  />
                )}
                <div>
                  <h2 className="text-2xl font-bold text-zinc-950 tracking-tight">
                    {category.name}
                  </h2>
                  <p className="text-gray-400 text-xs">
                    Available in {selectedCity.name}
                  </p>
                </div>
              </div>

              {/* Subcategories (Service Cards Grid) */}
              {category.subcategories && category.subcategories.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {category.subcategories.map((sub) => (
                    <div
                      key={sub._id}
                      onClick={() => handleSubcategoryClick(sub)}
                      className="group bg-white rounded-2xl overflow-hidden border border-zinc-200/80 hover:shadow-xl hover:border-black/10 transition-all duration-300 flex flex-col h-full cursor-pointer"
                    >
                      {/* Image Frame */}
                      <div className="relative aspect-video w-full overflow-hidden bg-gray-100 shrink-0">
                        <img
                          src={sub.image || "https://images.unsplash.com/photo-1581578731548-c64695cc6952"}
                          alt={sub.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                      </div>

                      {/* Info Body */}
                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <h3 className="text-lg font-bold text-gray-900 group-hover:text-black transition-colors mb-2">
                            {sub.name}
                          </h3>
                          <p className="text-gray-500 text-sm line-clamp-2">
                            Professional {sub.name.toLowerCase()} solutions tailored for your space.
                          </p>
                        </div>

                        <div className="mt-5 pt-4 border-t border-zinc-100 flex items-center justify-between">
                          <span className="text-xs font-semibold text-zinc-400 uppercase">
                            Premium Care
                          </span>
                          <span className="text-xs font-bold text-black group-hover:translate-x-1 transition-transform duration-200 flex items-center gap-1">
                            Explore
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                              strokeWidth={2.5}
                              stroke="currentColor"
                              className="w-3.5 h-3.5"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M8.25 4.5l7.5 7.5-7.5 7.5"
                              />
                            </svg>
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-400 text-sm italic pl-2">
                  No subcategory variants currently listed under this category.
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
