"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/components/AuthContext";
import apiClient from "@/lib/api";
import { useRouter } from "next/navigation";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircle";

const RESIDENTIAL_TYPES = [
  "Apartment",
  "Builder Floor",
  "Independent House",
  "Villa",
  "Penthouse",
  "Plot",
  "PG"
];

const COMMERCIAL_TYPES = [
  "Office Space",
  "Shop",
  "Warehouse",
  "Showroom",
  "Coworking Space",
  "Land",
  "Industrial Plot"
];

const AMENITIES_OPTIONS = [
  "Power Backup",
  "Water Storage",
  "Lift",
  "Reserved Parking",
  "Security",
  "Gymnasium",
  "Swimming Pool",
  "Club House",
  "Park",
  "Intercom",
  "Maintenance Staff"
];

export default function PostPropertyPage() {
  const router = useRouter();
  const { customer, loading: authLoading, setShowLoginModal } = useAuth();

  // Step states
  const [step, setStep] = useState(1); // 1: Basic & Type, 2: Location & Area, 3: Specs & Amenities, 4: Images & Submit

  // Options fetched from API
  const [cities, setCities] = useState([]);
  const [localities, setLocalities] = useState([]);
  const [loadingLocalities, setLoadingLocalities] = useState(false);
  const [postingCharge, setPostingCharge] = useState(0);

  // Fetch Posting Charge
  useEffect(() => {
    const fetchPostingCharge = async () => {
      try {
        const res = await apiClient.get("/settings/property_posting_charge");
        if (res.data?.data) {
          setPostingCharge(res.data.data.value || 0);
        }
      } catch (err) {
        console.error("Error fetching posting charge:", err);
      }
    };
    fetchPostingCharge();
  }, []);

  // Form State
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    listingType: "Sale",
    sectorType: "Residential",
    propertyType: "Apartment",
    price: "",
    tokenAmount: "",
    deposit: "",
    city: "",
    locality: "",
    bhk: "",
    bathrooms: "",
    floor: "",
    furnishingStatus: "Semi-Furnished",
    areaValue: "",
    areaUnit: "Sq-Ft",
    facing: "",
    parking: "",
    amenities: [],
    images: []
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Redirect or show login if not logged in
  useEffect(() => {
    if (!authLoading && !customer) {
      setShowLoginModal(true);
      router.push("/");
    }
  }, [customer, authLoading]);

  // Fetch Cities
  useEffect(() => {
    const fetchCities = async () => {
      try {
        const res = await apiClient.get("/cities");
        setCities(res.data?.data?.cities || []);
      } catch (err) {
        console.error("Error fetching cities:", err);
      }
    };
    fetchCities();
  }, []);

  // Fetch Localities when City changes
  useEffect(() => {
    if (!formData.city) {
      setLocalities([]);
      return;
    }
    const fetchLocalities = async () => {
      setLoadingLocalities(true);
      try {
        const res = await apiClient.get("/localities", {
          params: { city: formData.city, limit: 100 }
        });
        const locs = res.data?.data?.localities || res.data?.data || [];
        setLocalities(locs);
      } catch (err) {
        console.error("Error fetching localities:", err);
      } finally {
        setLoadingLocalities(false);
      }
    };
    fetchLocalities();
  }, [formData.city]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const updated = { ...prev, [name]: value };
      // Reset property type if sector classification changes
      if (name === "sectorType") {
        updated.propertyType = value === "Residential" ? "Apartment" : "Office Space";
      }
      return updated;
    });
  };

  const handleAmenityToggle = (amenity) => {
    setFormData((prev) => {
      const current = [...prev.amenities];
      const idx = current.indexOf(amenity);
      if (idx > -1) {
        current.splice(idx, 1);
      } else {
        current.push(amenity);
      }
      return { ...prev, amenities: current };
    });
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files || []);
    const promises = files.map((file) => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    });

    Promise.all(promises)
      .then((base64Images) => {
        setFormData((prev) => ({
          ...prev,
          images: [...prev.images, ...base64Images].slice(0, 5) // Limit to 5 images
        }));
      })
      .catch((err) => {
        console.error("Error reading files:", err);
        setError("Failed to process one or more images.");
      });
  };

  const removeImage = (index) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, idx) => idx !== index)
    }));
  };

  const handleNext = () => {
    if (step === 1) {
      if (!formData.title.trim()) return setError("Title is required");
      if (!formData.price || formData.price <= 0) return setError("Please enter a valid price");
    } else if (step === 2) {
      if (!formData.city) return setError("City is required");
      if (!formData.locality) return setError("Locality is required");
      if (!formData.areaValue || formData.areaValue <= 0) return setError("Please enter a valid area dimensions");
    }
    setError("");
    setStep((prev) => prev + 1);
  };

  const handlePrev = () => {
    setError("");
    setStep((prev) => prev - 1);
  };

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (step < 4) {
      handleNext();
      return;
    }

    if (!formData.images || formData.images.length === 0) {
      setError("Please upload at least 1 image of the property.");
      setSubmitting(false);
      return;
    }

    setSubmitting(true);
    setError("");

    const payload = {
      ...formData,
      price: Number(formData.price),
      tokenAmount: formData.tokenAmount ? Number(formData.tokenAmount) : 0,
      areaValue: Number(formData.areaValue),
      bhk: formData.bhk ? Number(formData.bhk) : null,
      bathrooms: formData.bathrooms ? Number(formData.bathrooms) : null,
      floor: formData.floor ? Number(formData.floor) : null,
      parking: formData.parking ? Number(formData.parking) : 0
    };

    try {
      if (postingCharge > 0) {
        const isLoaded = await loadRazorpayScript();
        if (!isLoaded) {
          alert("Failed to load payment gateway. Please check your internet connection.");
          setSubmitting(false);
          return;
        }

        const options = {
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "rzp_test_TLHNwYt7i5Fub0",
          amount: Math.round(postingCharge * 100),
          currency: "INR",
          name: "Estind",
          description: "Property Listing Registration Charge",
          handler: async function (response) {
            setSubmitting(true);
            try {
              payload.razorpay_payment_id = response.razorpay_payment_id;
              await apiClient.post("/properties/public-register", payload);
              setSuccess(true);
            } catch (err) {
              alert(err.response?.data?.message || "Payment verification or registration failed. Please contact support.");
            } finally {
              setSubmitting(false);
            }
          },
          prefill: {
            name: customer?.name || "",
            contact: customer?.phone || "",
          },
          theme: {
            color: "#000000",
          },
          modal: {
            ondismiss: function () {
              setSubmitting(false);
            }
          }
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      } else {
        await apiClient.post("/properties/public-register", payload);
        setSuccess(true);
      }
    } catch (err) {
      console.error("Submission failed:", err);
      setError(err.response?.data?.message || "Failed to submit property. Please verify your details.");
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#030712] text-white flex items-center justify-center">
        <div className="text-lg font-semibold">Loading authorization profile...</div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-[#030712] text-white flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-zinc-950 border border-zinc-800 rounded-3xl p-8 text-center shadow-2xl">
          <CheckCircleOutlineIcon className="text-emerald-500 text-6xl mb-4" />
          <h2 className="text-2xl font-bold mb-2">Submitted Successfully!</h2>
          <p className="text-zinc-400 text-sm mb-6 leading-relaxed">
            Your property listing has been successfully submitted to the Estind administrators. Once approved, it will be posted publicly.
          </p>
          <button
            onClick={() => router.push("/profile")}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition duration-150 cursor-pointer"
          >
            Go to My Profile
          </button>
        </div>
      </div>
    );
  }

  const propertyTypes = formData.sectorType === "Residential" ? RESIDENTIAL_TYPES : COMMERCIAL_TYPES;

  return (
    <div className="min-h-screen bg-[#030712] text-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Back navigation */}
        <button
          type="button"
          onClick={() => {
            if (step > 1) {
              handlePrev();
            } else {
              router.back();
            }
          }}
          className="flex items-center gap-2 text-zinc-400 hover:text-white transition mb-6 text-sm font-semibold cursor-pointer"
        >
          <ArrowBackIcon className="w-4 h-4" />
          Back
        </button>

        {/* Wizard Container */}
        <div className="bg-zinc-950 border border-zinc-900 rounded-3xl shadow-2xl overflow-hidden p-6 sm:p-10">
          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Post Your Property</h1>
            <p className="text-zinc-400 text-xs sm:text-sm mt-1">
              Fill details to submit your property. It will go live after admin approval.
            </p>

            {/* Steps indicator */}
            <div className="flex items-center gap-2 mt-6">
              {[1, 2, 3, 4].map((s) => (
                <div
                  key={s}
                  className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${s <= step ? "bg-emerald-500" : "bg-zinc-800"
                    }`}
                />
              ))}
            </div>
            <div className="flex justify-between text-xs text-zinc-500 mt-2">
              <span>Basic Details</span>
              <span>Location</span>
              <span>Specs & Details</span>
              <span>Confirm</span>
            </div>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-950/40 border border-red-900/60 rounded-2xl text-red-400 text-sm font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* STEP 1: Basic & Type */}
            {step === 1 && (
              <div className="space-y-6 animate-fadeIn">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                      Listing Type
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      {["Sale", "Rent"].map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setFormData((prev) => ({ ...prev, listingType: t }))}
                          className={`py-3 rounded-xl border text-sm font-bold transition duration-150 cursor-pointer ${formData.listingType === t
                              ? "bg-zinc-900 border-emerald-500 text-white"
                              : "bg-transparent border-zinc-850 text-zinc-450 hover:text-white"
                            }`}
                        >
                          For {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                      Sector Classification
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      {["Residential", "Commercial"].map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() =>
                            setFormData((prev) => ({
                              ...prev,
                              sectorType: t,
                              propertyType: t === "Residential" ? "Apartment" : "Office Space"
                            }))
                          }
                          className={`py-3 rounded-xl border text-sm font-bold transition duration-150 cursor-pointer ${formData.sectorType === t
                              ? "bg-zinc-900 border-emerald-500 text-white"
                              : "bg-transparent border-zinc-850 text-zinc-450 hover:text-white"
                            }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                    Property Sub-Type
                  </label>
                  <select
                    name="propertyType"
                    value={formData.propertyType}
                    onChange={handleInputChange}
                    className="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 transition"
                  >
                    {propertyTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                    Listing Title
                  </label>
                  <input
                    type="text"
                    name="title"
                    placeholder="e.g. Luxury 3 BHK flat with park view"
                    value={formData.title}
                    onChange={handleInputChange}
                    className="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 transition"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                      Price (₹)
                    </label>
                    <input
                      type="number"
                      name="price"
                      placeholder="e.g. 7500000"
                      value={formData.price}
                      onChange={handleInputChange}
                      className="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 transition"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                      {formData.listingType === "Sale" ? "Booking/Token Amount (₹)" : "Monthly Deposit (₹)"}
                    </label>
                    <input
                      type={formData.listingType === "Sale" ? "number" : "text"}
                      name={formData.listingType === "Sale" ? "tokenAmount" : "deposit"}
                      placeholder={formData.listingType === "Sale" ? "e.g. 50000" : "e.g. 2 months"}
                      value={formData.listingType === "Sale" ? formData.tokenAmount : formData.deposit}
                      onChange={handleInputChange}
                      className="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 transition"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: Location & Area */}
            {step === 2 && (
              <div className="space-y-6 animate-fadeIn">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                      Select City
                    </label>
                    <select
                      name="city"
                      value={formData.city}
                      onChange={handleInputChange}
                      className="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 transition"
                      required
                    >
                      <option value="">-- Choose City --</option>
                      {cities.map((c) => (
                        <option key={c._id} value={c._id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                      Select Locality
                    </label>
                    <select
                      name="locality"
                      value={formData.locality}
                      onChange={handleInputChange}
                      disabled={!formData.city || loadingLocalities}
                      className="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 transition disabled:opacity-50"
                      required
                    >
                      <option value="">
                        {loadingLocalities ? "Loading localities..." : "-- Choose Locality --"}
                      </option>
                      {localities.map((l) => (
                        <option key={l._id} value={l._id}>
                          {l.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                      Area Dimensions Value
                    </label>
                    <input
                      type="number"
                      name="areaValue"
                      placeholder="e.g. 1200"
                      value={formData.areaValue}
                      onChange={handleInputChange}
                      className="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 transition"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                      Area Unit
                    </label>
                    <select
                      name="areaUnit"
                      value={formData.areaUnit}
                      onChange={handleInputChange}
                      className="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 transition"
                    >
                      {["Sq-Ft", "Sq-Yd", "Sq-Mt", "Gaj", "Acre"].map((unit) => (
                        <option key={unit} value={unit}>
                          {unit}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: Specs & Amenities */}
            {step === 3 && (
              <div className="space-y-6 animate-fadeIn">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {formData.sectorType === "Residential" && (
                    <div>
                      <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">
                        BHK Count
                      </label>
                      <input
                        type="number"
                        name="bhk"
                        placeholder="e.g. 3"
                        value={formData.bhk}
                        onChange={handleInputChange}
                        className="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-emerald-500 transition"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">
                      Bathrooms
                    </label>
                    <input
                      type="number"
                      name="bathrooms"
                      placeholder="e.g. 2"
                      value={formData.bathrooms}
                      onChange={handleInputChange}
                      className="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-emerald-500 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">
                      Floor Number
                    </label>
                    <input
                      type="number"
                      name="floor"
                      placeholder="e.g. 4"
                      value={formData.floor}
                      onChange={handleInputChange}
                      className="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-emerald-500 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">
                      Parking Spots
                    </label>
                    <input
                      type="number"
                      name="parking"
                      placeholder="e.g. 1"
                      value={formData.parking}
                      onChange={handleInputChange}
                      className="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-emerald-500 transition"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                      Furnishing Status
                    </label>
                    <select
                      name="furnishingStatus"
                      value={formData.furnishingStatus}
                      onChange={handleInputChange}
                      className="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 transition"
                    >
                      {["Unfurnished", "Semi-Furnished", "Fully-Furnished", ""].map((opt) => (
                        <option key={opt} value={opt}>
                          {opt || "-- Not Specified --"}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                      Property Facing Direction
                    </label>
                    <input
                      type="text"
                      name="facing"
                      placeholder="e.g. North-East"
                      value={formData.facing}
                      onChange={handleInputChange}
                      className="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                    Property Description
                  </label>
                  <textarea
                    name="description"
                    rows={4}
                    placeholder="Enter key details, features, or nearby locations of your property..."
                    value={formData.description}
                    onChange={handleInputChange}
                    className="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 transition resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-3">
                    Amenities & Features
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {AMENITIES_OPTIONS.map((a) => (
                      <button
                        key={a}
                        type="button"
                        onClick={() => handleAmenityToggle(a)}
                        className={`px-4 py-2.5 rounded-xl border text-xs font-medium transition text-left duration-150 cursor-pointer ${formData.amenities.includes(a)
                            ? "bg-emerald-950/20 border-emerald-500 text-emerald-350"
                            : "bg-zinc-900/40 border-zinc-850 text-zinc-400 hover:text-white"
                          }`}
                      >
                        {a}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4: Images & Submit */}
            {step === 4 && (
              <div className="space-y-6 animate-fadeIn">
                <div>
                  <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                    Upload Property Images (Max 5)
                  </label>
                  <input
                    id="property-image-input"
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    disabled={formData.images.length >= 5}
                  />
                  <label htmlFor="property-image-input" className="block mt-1">
                    <div className="flex justify-center px-6 pt-5 pb-6 border-2 border-zinc-800 border-dashed rounded-2xl bg-zinc-900/20 hover:border-zinc-700 transition cursor-pointer">
                      <div className="space-y-1 text-center">
                        <svg
                          className="mx-auto h-12 w-12 text-zinc-500"
                          stroke="currentColor"
                          fill="none"
                          viewBox="0 0 48 48"
                        >
                          <path
                            d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <div className="flex text-sm text-zinc-400 justify-center">
                          <span className="font-semibold text-emerald-555 hover:text-emerald-400">
                            Click to select images
                          </span>
                        </div>
                        <p className="text-xs text-zinc-500">PNG, JPG, WEBP up to 5MB (Max 5 images)</p>
                      </div>
                    </div>
                  </label>
                </div>

                {formData.images.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mt-4">
                    {formData.images.map((img, idx) => (
                      <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-zinc-800">
                        <img src={img} alt="Property preview" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removeImage(idx)}
                          className="absolute top-1 right-1 bg-red-600/90 text-white rounded-full p-1 hover:bg-red-700 transition"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Owner Information verification */}
                <div className="bg-zinc-900/40 border border-zinc-850 rounded-2xl p-5 mt-6">
                  <h3 className="text-sm font-bold mb-3 text-zinc-300">Listing Contact Information</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-zinc-400">
                    <div>
                      <span className="font-semibold text-zinc-500 block uppercase tracking-wider mb-0.5">Owner Name</span>
                      <span className="text-sm text-white font-medium">{customer?.name}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-zinc-500 block uppercase tracking-wider mb-0.5">Owner Phone</span>
                      <span className="text-sm text-white font-medium">{customer?.phone}</span>
                    </div>
                  </div>
                  <p className="text-[10px] text-zinc-500 mt-4 italic">
                    Note: Your property listing will display these contact credentials to the admin.
                  </p>
                </div>

                {postingCharge > 0 && (
                  <div className="bg-zinc-950 border border-amber-900/50 rounded-2xl p-5 mt-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div>
                      <h3 className="text-sm font-bold text-amber-500">Property Listing Fee</h3>
                      <p className="text-xs text-zinc-400 mt-1">
                        A one-time charge is applicable to register and submit your property listing.
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-zinc-500 text-xs block font-semibold uppercase tracking-wider mb-0.5">Listing Fee</span>
                      <span className="text-lg font-black text-white">₹{postingCharge.toLocaleString("en-IN")}</span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Actions Buttons Panel */}
            <div className="flex justify-between items-center pt-8 border-t border-zinc-900">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={handlePrev}
                  className="px-6 py-2.5 rounded-xl border border-zinc-800 hover:bg-zinc-900 text-sm font-bold text-zinc-300 hover:text-white transition duration-150 cursor-pointer"
                >
                  Previous
                </button>
              ) : (
                <div />
              )}

              {step < 4 ? (
                <button
                  key="btn-next"
                  type="button"
                  onClick={handleNext}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-sm font-bold text-white transition duration-150 cursor-pointer"
                >
                  Next
                </button>
              ) : (
                <button
                  key="btn-submit"
                  type="submit"
                  disabled={submitting}
                  className="px-8 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-sm font-bold text-white transition duration-150 cursor-pointer disabled:opacity-50"
                >
                  {submitting ? "Submitting..." : postingCharge > 0 ? `Pay & Submit Property` : "Submit Property"}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
