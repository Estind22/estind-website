"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import apiClient, { API_ROUTES } from "@/lib/api";

const LocationContext = createContext();

export function LocationProvider({ children }) {
  const [selectedCity, setSelectedCity] = useState(null); // stores the matched city object
  const [allCities, setAllCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // Fetch active cities from backend
  const fetchCities = async () => {
    try {
      const res = await apiClient.get(API_ROUTES.CITIES, {
        params: { active: true }
      });
      const citiesList = res.data?.data?.cities;
      if (citiesList) {
        setAllCities(citiesList);
        return citiesList;
      }
    } catch (err) {
      console.error("Failed to fetch cities via axios", err);
    }
    return [];
  };

  // Ask for browser geolocation and reverse geocode using OSM Nominatim API
  const detectLocation = async (citiesList) => {
    if (!navigator.geolocation) {
      console.log("📍 Geolocation is not supported by this browser.");
      return false;
    }

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            console.log(`📍 Browser Coordinates obtained: Lat ${latitude}, Lon ${longitude}`);
            
            const res = await fetch(
              `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
            );
            const data = await res.json();
            console.log("📍 Nominatim API Response:", data);
            
            const address = data?.address;
            const detectedCityName = address?.city || address?.town || address?.state_district || "";
            console.log("📍 Detected City Name from API:", detectedCityName);

            if (detectedCityName) {
              const queryName = detectedCityName.toLowerCase();
              // Try to find a match in our seeded/active cities database
              const matched = citiesList.find((c) => {
                const nameMatch = c.name.toLowerCase().includes(queryName) || queryName.includes(c.name.toLowerCase());
                
                // Check if any of the alternateNames array match the queryName
                const altMatch = Array.isArray(c.alternateNames) && c.alternateNames.some(
                  (alt) => alt.toLowerCase().includes(queryName) || queryName.includes(alt.toLowerCase())
                );
                
                return nameMatch || altMatch;
              });
              console.log("📍 Match result with DB active cities (including alternateNames):", matched ? matched.name : "None");
              
              if (matched) {
                setSelectedCity(matched);
                localStorage.setItem("estind-selected-city", JSON.stringify(matched));
                resolve(true);
                return;
              }
            }
          } catch (err) {
            console.error("📍 Reverse geocoding failed", err);
          }
          resolve(false);
        },
        (error) => {
          console.log("📍 Browser Geolocation rejected or failed:", error.message);
          resolve(false);
        },
        { timeout: 8000 }
      );
    });
  };

  useEffect(() => {
    const initializeLocation = async () => {
      setLoading(true);
      const citiesList = await fetchCities();

      // Check local storage first
      const stored = localStorage.getItem("estind-selected-city");
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          // Verify if it is still in the active list
          const stillActive = citiesList.find((c) => c._id === parsed._id);
          if (stillActive) {
            setSelectedCity(stillActive);
            setLoading(false);
            return;
          }
        } catch (e) {
          localStorage.removeItem("estind-selected-city");
        }
      }

      // Try browser geolocation
      const detected = await detectLocation(citiesList);
      if (!detected) {
        // If not detected, open selection modal
        setShowModal(true);
      }
      setLoading(false);
    };

    initializeLocation();
  }, []);

  const changeCity = (city) => {
    setSelectedCity(city);
    localStorage.setItem("estind-selected-city", JSON.stringify(city));
    setShowModal(false);
  };

  return (
    <LocationContext.Provider
      value={{
        selectedCity,
        allCities,
        loading,
        showModal,
        setShowModal,
        changeCity,
      }}
    >
      {children}

      {/* Elegant glassmorphic selection modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md px-4 animate-fadeIn">
          <div className="bg-white rounded-2xl p-6 sm:p-8 w-full max-w-lg shadow-2xl border border-white/20 transform transition-all scale-100 duration-300">
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Select Your City</h3>
            <p className="text-gray-500 text-sm mb-6">
              Please choose your city to view the services and properties available in your area.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-72 overflow-y-auto mb-6 pr-1">
              {allCities.map((city) => (
                <button
                  key={city._id}
                  onClick={() => changeCity(city)}
                  className="flex items-center gap-3 p-3 text-left rounded-xl border border-gray-200 hover:border-black/60 hover:bg-gray-50 transition duration-200 group"
                >
                  <span className="text-2xl group-hover:scale-110 transition-transform duration-200">
                    {city.icon || "🏙️"}
                  </span>
                  <div>
                    <span className="font-semibold text-gray-800 text-sm block">
                      {city.name}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            {selectedCity && (
              <button
                onClick={() => setShowModal(false)}
                className="w-full py-2.5 text-center text-sm font-semibold rounded-lg bg-gray-100 hover:bg-gray-200 transition text-gray-700"
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      )}
    </LocationContext.Provider>
  );
}

export function useLocation() {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error("useLocation must be used within LocationProvider");
  }
  return context;
}
