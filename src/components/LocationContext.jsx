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

      {/* Elegant MUI Dialog Modal for City Selection */}
      <Dialog
        open={showModal}
        onClose={() => selectedCity && setShowModal(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "16px",
            p: 1.5,
            boxShadow: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)"
          }
        }}
      >
        <DialogTitle sx={{ m: 0, p: 2, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Typography variant="h6" fontWeight="bold" color="text.primary">
            Select Your City
          </Typography>
          {selectedCity && (
            <IconButton onClick={() => setShowModal(false)} size="small">
              <CloseIcon />
            </IconButton>
          )}
        </DialogTitle>

        <DialogContent sx={{ p: 2, pt: 0 }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Please choose your city to view the services and properties available in your area.
          </Typography>

          <Grid container spacing={2} sx={{ maxHeight: "320px", overflowY: "auto", pr: 0.5 }}>
            {allCities.map((city) => (
              <Grid item xs={12} sm={6} key={city._id}>
                <button
                  onClick={() => changeCity(city)}
                  className="w-full flex items-center gap-3 p-3 text-left rounded-xl border border-gray-200 hover:border-black/60 hover:bg-gray-50 transition duration-200 group"
                  style={{ background: "none", cursor: "pointer" }}
                >
                  <span className="text-xl group-hover:scale-110 transition-transform duration-200">
                    {city.icon || "🏙️"}
                  </span>
                  <Typography variant="subtitle2" fontWeight="bold" sx={{ color: "text.primary", fontSize: "0.85rem" }}>
                    {city.name}
                  </Typography>
                </button>
              </Grid>
            ))}
          </Grid>

          {selectedCity && (
            <Box sx={{ mt: 3 }}>
              <Button
                variant="outlined"
                fullWidth
                onClick={() => setShowModal(false)}
                sx={{
                  borderRadius: "10px",
                  py: 1,
                  textTransform: "none",
                  fontWeight: "bold",
                  color: "text.secondary",
                  borderColor: "divider",
                  "&:hover": {
                    borderColor: "text.primary",
                    backgroundColor: "rgba(0,0,0,0.02)"
                  }
                }}
              >
                Cancel
              </Button>
            </Box>
          )}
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
