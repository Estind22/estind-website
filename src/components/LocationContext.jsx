"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import apiClient, { API_ROUTES } from "@/lib/api";
import { Dialog, DialogTitle, DialogContent, Button, Typography, Grid, IconButton, Box } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import LocationOnIcon from "@mui/icons-material/LocationOn";

const LocationContext = createContext();

export function LocationProvider({ children }) {
  const [selectedCity, setSelectedCity] = useState(null);
  const [allCities, setAllCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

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
              const matched = citiesList.find((c) => {
                const nameMatch = c.name.toLowerCase().includes(queryName) || queryName.includes(c.name.toLowerCase());
                const altMatch = Array.isArray(c.alternateNames) && c.alternateNames.some(
                  (alt) => alt.toLowerCase().includes(queryName) || queryName.includes(alt.toLowerCase())
                );
                return nameMatch || altMatch;
              });
              console.log("📍 Match result with DB active cities:", matched ? matched.name : "None");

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
    setSearchTerm("");
  };

  const filteredCities = allCities.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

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

      {/* Interactive, Minimalistic Dialog Modal for City Selection */}
      <Dialog
        open={showModal}
        onClose={() => {
          if (selectedCity) {
            setShowModal(false);
            setSearchTerm("");
          }
        }}
        maxWidth="sm"
        fullWidth
        slotProps={{
          paper: {
            sx: {
              borderRadius: "24px",
              p: 1.5,
              boxShadow: "0 25px 50px -12px rgb(15 23 42 / 0.18)",
              backgroundColor: "#ffffff"
            }
          }
        }}
      >
        <DialogTitle sx={{ m: 0, p: 3, pb: 2, display: "flex", flexDirection: "column", gap: 0.5, position: "relative", backgroundColor: "#ffffff" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <LocationOnIcon sx={{ color: "#0028b8", fontSize: 24 }} />
            <Typography variant="h5" fontWeight="800" sx={{ color: "#0f172a", letterSpacing: "-0.02em" }}>
              Select City
            </Typography>
          </Box>
          <Typography variant="caption" sx={{ color: "#64748b", fontWeight: 600, mt: 0.5 }}>
            Choose your location to view properties and services near you
          </Typography>
          {selectedCity && (
            <IconButton
              onClick={() => { setShowModal(false); setSearchTerm(""); }}
              size="small"
              sx={{
                position: "absolute",
                right: 20,
                top: 20,
                color: "#475569",
                backgroundColor: "#f1f5f9",
                "&:hover": { backgroundColor: "#eff6ff", color: "#0028b8" }
              }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          )}
        </DialogTitle>

        <DialogContent sx={{ p: 3, pt: 0, backgroundColor: "#ffffff" }}>

          {/* Minimalist Search Bar */}
          <input
            type="text"
            placeholder="Search for your city..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-3 mb-4 bg-[#f8fafc] focus:bg-white border border-slate-200 focus:border-[#0028b8] rounded-xl text-sm font-semibold text-slate-900 focus:outline-none transition-all placeholder:text-slate-400"
          />

          <div className="max-h-[380px] overflow-y-auto pr-1 scrollbar-thin">
            {filteredCities.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-xs font-bold">
                No active locations found matching &ldquo;{searchTerm}&rdquo;
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2 pb-1">
                {filteredCities.map((city) => {
                  const isActive = city._id === selectedCity?._id;
                  const cityImg = city.image || "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600";
                  return (
                    <button
                      key={city._id}
                      onClick={() => changeCity(city)}
                      className={`relative overflow-hidden w-full h-32 rounded-2xl text-center transition-all duration-300 group ${isActive
                        ? "border-[3px] border-[#0028b8] shadow-md"
                        : "border border-slate-200 hover:border-blue-300"
                        }`}
                      style={{ cursor: "pointer" }}
                    >
                      {/* Image background with zoom effect on hover */}
                      <img
                        src={cityImg}
                        alt={city.name}
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      {/* Overlay for readability */}
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/30 to-transparent transition-opacity duration-300 group-hover:opacity-90" />

                      {/* Text */}
                      <div className="absolute inset-x-0 bottom-0 p-3 z-10 flex flex-col items-center">
                        <span className="text-white text-xs font-extrabold tracking-wider uppercase drop-shadow-md">
                          {city.name}
                        </span>
                      </div>

                      {/* Active Indicator Badge */}
                      {isActive && (
                        <div className="absolute top-2 right-2 bg-[#0028b8] text-white rounded-full p-1 shadow-md z-20 flex items-center justify-center">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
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
