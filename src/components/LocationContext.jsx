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
        onClose={() => selectedCity && { ...setShowModal(false), ...setSearchTerm("") }}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "24px",
            p: 1,
            boxShadow: "0 25px 50px -12px rgb(0 0 0 / 0.12)",
            backgroundColor: "#f8fafc" // soft off-white bg
          }
        }}
      >
        <DialogTitle sx={{ m: 0, p: 2.5, display: "flex", justifyBetween: "center", alignItems: "center", backgroundColor: "#f8fafc" }}>
          <Typography variant="h6" fontWeight="900" color="text.primary" sx={{ letterSpacing: "-0.025em" }}>
            Select City
          </Typography>
          {selectedCity && (
            <IconButton 
              onClick={() => { setShowModal(false); setSearchTerm(""); }} 
              size="small"
              sx={{ color: "text.secondary", ml: "auto" }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          )}
        </DialogTitle>

        <DialogContent sx={{ p: 2.5, pt: 0, backgroundColor: "#f8fafc" }}>
          
          {/* Minimalist Search Bar */}
          <input
            type="text"
            placeholder="Search for your city..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-3 mb-4 bg-white border border-zinc-200 focus:border-zinc-500 rounded-xl text-sm font-semibold focus:outline-none transition-all placeholder:text-zinc-400 shadow-sm"
          />

          <div className="max-h-[300px] overflow-y-auto pr-1 scrollbar-thin">
            {filteredCities.length === 0 ? (
              <div className="text-center py-8 text-zinc-400 text-xs font-bold">
                No active locations found matching "{searchTerm}"
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {filteredCities.map((city) => {
                  const isActive = city._id === selectedCity?._id;
                  return (
                    <button
                      key={city._id}
                      onClick={() => changeCity(city)}
                      className={`flex flex-col items-center justify-center p-4 rounded-xl border text-center transition-all duration-200 group ${
                        isActive
                          ? "bg-zinc-950 text-white border-zinc-950 shadow-md scale-[1.03]"
                          : "bg-white hover:bg-zinc-50 border-zinc-150 hover:border-zinc-300 shadow-sm"
                      }`}
                      style={{ cursor: "pointer" }}
                    >
                      <span className="text-2xl mb-1.5 group-hover:scale-110 transition-transform duration-200">
                        {city.icon || "🏙️"}
                      </span>
                      <span className={`text-xs font-bold tracking-tight ${isActive ? "text-white" : "text-zinc-800"}`}>
                        {city.name}
                      </span>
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
