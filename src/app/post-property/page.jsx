"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/components/AuthContext";
import { useLocation } from "@/components/LocationContext";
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
  const { selectedCity } = useLocation();

  // Step states
  const [step, setStep] = useState(1); // 1: Basic & Type, 2: Location & Area, 3: Specs & Amenities, 4: Images & Submit

  // Options fetched from API
  const [cities, setCities] = useState([]);
  const [localities, setLocalities] = useState([]);
  const [loadingLocalities, setLoadingLocalities] = useState(false);
  const [projects, setProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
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
    project: "",
    requestedProject: {
      name: "",
      developer: "",
      constructionStatus: "Ready to Move",
      description: "",
    },
    bhk: "",
    bathrooms: "",
    balconies: "",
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

  // Pre-select city from Navbar LocationContext when available
  useEffect(() => {
    if (selectedCity?._id && !formData.city) {
      setFormData((prev) => ({ ...prev, city: selectedCity._id }));
    }
  }, [selectedCity?._id, formData.city]);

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

  // Fetch Localities & Projects when City changes
  useEffect(() => {
    if (!formData.city) {
      setLocalities([]);
      setProjects([]);
      return;
    }
    const fetchCityDependencies = async () => {
      setLoadingLocalities(true);
      setLoadingProjects(true);
      try {
        const [locRes, projRes] = await Promise.all([
          apiClient.get("/localities", { params: { city: formData.city, limit: 100 } }),
          apiClient.get("/projects", { params: { city: formData.city, active: "true", limit: 100 } }),
        ]);
        const locs = locRes.data?.data?.localities || locRes.data?.data || [];
        const projs = projRes.data?.data?.projects || projRes.data?.data || [];
        setLocalities(locs);
        setProjects(Array.isArray(projs) ? projs : []);
      } catch (err) {
        console.error("Error fetching city localities/projects:", err);
      } finally {
        setLoadingLocalities(false);
        setLoadingProjects(false);
      }
    };
    fetchCityDependencies();
  }, [formData.city]);

  const selectedProjectObj =
    formData.project && formData.project !== "__NEW__"
      ? projects.find((p) => p._id === formData.project) || null
      : null;
  const projectConfigurations = selectedProjectObj?.configurations || [];
  const selectedConfig =
    projectConfigurations.find((c) => Number(c.bhk) === Number(formData.bhk)) || null;

  const applyProjectSizePreset = (sz, bhkOverride = null) => {
    if (!sz) return;
    setFormData((prev) => ({
      ...prev,
      ...(bhkOverride !== null ? { bhk: String(bhkOverride) } : {}),
      areaValue: sz.areaValue ?? prev.areaValue,
      areaUnit: sz.areaUnit || prev.areaUnit || "Sq-Ft",
      ...(sz.bathrooms !== null && sz.bathrooms !== undefined && sz.bathrooms !== ""
        ? { bathrooms: String(sz.bathrooms) }
        : {}),
      ...(sz.balconies !== null && sz.balconies !== undefined && sz.balconies !== ""
        ? { balconies: String(sz.balconies) }
        : {}),
      ...(sz.floor !== null && sz.floor !== undefined && sz.floor !== ""
        ? { floor: String(sz.floor) }
        : {}),
      ...(sz.furnishingStatus ? { furnishingStatus: sz.furnishingStatus } : {}),
      ...(sz.facing ? { facing: sz.facing } : {}),
      ...(sz.parking !== null && sz.parking !== undefined && sz.parking !== ""
        ? { parking: String(sz.parking) }
        : {}),
    }));
  };

  // Sync fixed amenities from selected project
  useEffect(() => {
    if (selectedProjectObj && Array.isArray(selectedProjectObj.amenities)) {
      setFormData((prev) => ({
        ...prev,
        amenities: selectedProjectObj.amenities,
      }));
    }
  }, [selectedProjectObj?._id]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const updated = { ...prev, [name]: value };
      // Reset property type if sector classification changes
      if (name === "sectorType") {
        updated.propertyType = value === "Residential" ? "Apartment" : "Office Space";
      }
      if (name === "city") {
        updated.locality = "";
        updated.project = "";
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

  const handleImageUpload = async (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    e.target.value = "";
    if (selectedFiles.length === 0) return;

    const remainingSlots = Math.max(0, 5 - formData.images.length);
    const filesToUpload = selectedFiles.slice(0, remainingSlots);
    if (filesToUpload.length === 0) return;

    setUploadingImages(true);
    setError("");
    try {
      const uploadedUrls = [];
      for (const file of filesToUpload) {
        if (file.size > 5 * 1024 * 1024) {
          throw new Error(`${file.name} exceeds 5MB limit.`);
        }
        const fd = new FormData();
        fd.append("file", file);
        fd.append("type", "properties");

        const res = await fetch("/api/r2-presign-put", {
          method: "POST",
          body: fd,
        });
        if (!res.ok) {
          throw new Error(`Failed to upload ${file.name}`);
        }
        const data = await res.json();
        if (!data.publicUrl) {
          throw new Error(`Missing uploaded URL for ${file.name}`);
        }
        uploadedUrls.push(data.publicUrl);
      }

      setFormData((prev) => ({
        ...prev,
        images: [...prev.images, ...uploadedUrls].slice(0, 5),
      }));
    } catch (err) {
      console.error("Error uploading images:", err);
      setError(err.message || "Failed to upload one or more images.");
    } finally {
      setUploadingImages(false);
    }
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
      if (formData.project === "__NEW__" && !formData.requestedProject.name.trim()) {
        return setError("Please enter the new project name");
      }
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
      project: formData.project && formData.project !== "__NEW__" ? formData.project : null,
      requestedProject:
        formData.project === "__NEW__" && formData.requestedProject?.name?.trim()
          ? formData.requestedProject
          : null,
      price: Number(formData.price),
      tokenAmount: formData.tokenAmount ? Number(formData.tokenAmount) : 0,
      areaValue: Number(formData.areaValue),
      bhk: formData.bhk ? Number(formData.bhk) : null,
      bathrooms: formData.bathrooms !== "" ? Number(formData.bathrooms) : null,
      balconies: formData.balconies !== "" ? Number(formData.balconies) : null,
      floor: formData.floor !== "" ? Number(formData.floor) : null,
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
            color: "#0028b8",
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
      <div className="min-h-screen bg-transparent text-slate-800 flex flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 border-4 border-blue-100 border-t-[#0028b8] rounded-full animate-spin" />
        <div className="text-sm font-semibold text-slate-500">Loading authorization profile...</div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-transparent flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-3xl p-8 text-center shadow-xl">
          <CheckCircleOutlineIcon className="text-[#0028b8] text-6xl mb-4" />
          <h2 className="text-2xl font-extrabold text-slate-900 mb-2">Submitted Successfully!</h2>
          <p className="text-slate-500 text-sm mb-6 leading-relaxed">
            Your property listing has been successfully submitted to the Estind administrators. Once approved, it will be posted publicly.
          </p>
          <button
            onClick={() => router.push("/profile")}
            className="w-full py-3 bg-[#0028b8] hover:bg-[#001f8f] text-white rounded-xl font-bold transition duration-150 cursor-pointer"
          >
            Go to My Profile
          </button>
        </div>
      </div>
    );
  }

  const propertyTypes = formData.sectorType === "Residential" ? RESIDENTIAL_TYPES : COMMERCIAL_TYPES;

  return (
    <div className="min-h-screen bg-transparent text-slate-900 py-10 px-4 sm:px-6 lg:px-8">
      <div className="w-full lg:w-[85%] mx-auto">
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
          className="flex items-center gap-2 text-slate-500 hover:text-[#0028b8] transition mb-6 text-sm font-semibold cursor-pointer"
        >
          <ArrowBackIcon className="w-4 h-4" />
          Back
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: Image & Highlights Showcase */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-lg shadow-slate-200/50 overflow-hidden">
              <div className="relative h-64 sm:h-80 lg:h-[360px] w-full overflow-hidden">
                <img
                  src="/desktop.png"
                  alt="Post your property on Estind"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/35 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 text-white space-y-2">
                  <span className="inline-block text-[10px] font-bold uppercase tracking-widest bg-[#0028b8] text-white px-3 py-1 rounded-full">
                    Zero Brokerage • Direct Listing
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-snug">
                    List Your Property on Estind
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                    Reach thousands of verified buyers and tenants directly with transparent pricing.
                  </p>
                </div>
              </div>

              <div className="p-6 space-y-3 bg-white">
                <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-slate-700">
                  <span className="w-5 h-5 rounded-full bg-blue-50 text-[#0028b8] flex items-center justify-center text-xs font-bold shrink-0">✓</span>
                  <span>Verified buyer &amp; tenant enquiries</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-slate-700">
                  <span className="w-5 h-5 rounded-full bg-blue-50 text-[#0028b8] flex items-center justify-center text-xs font-bold shrink-0">✓</span>
                  <span>Fast admin verification &amp; SEO listing</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-slate-700">
                  <span className="w-5 h-5 rounded-full bg-blue-50 text-[#0028b8] flex items-center justify-center text-xs font-bold shrink-0">✓</span>
                  <span>Dedicated support from our regional team</span>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Wizard Container */}
          <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl sm:rounded-3xl shadow-lg shadow-slate-200/50 overflow-hidden p-6 sm:p-10">
            <div className="mb-8">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Post Your Property</h1>
              <p className="text-slate-500 text-xs sm:text-sm mt-1">
                Fill details to submit your property. It will go live after admin approval.
              </p>

              {/* Steps indicator */}
              <div className="flex items-center gap-2 mt-6">
                {[1, 2, 3, 4].map((s) => (
                  <div
                    key={s}
                    className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${s <= step ? "bg-[#0028b8]" : "bg-slate-200"}`}
                  />
                ))}
              </div>
              <div className="flex justify-between text-xs font-semibold text-slate-400 mt-2">
                <span className={step >= 1 ? "text-[#0028b8]" : ""}>Basic Details</span>
                <span className={step >= 2 ? "text-[#0028b8]" : ""}>Location</span>
                <span className={step >= 3 ? "text-[#0028b8]" : ""}>Specs &amp; Details</span>
                <span className={step >= 4 ? "text-[#0028b8]" : ""}>Confirm</span>
              </div>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-sm font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* STEP 1: Basic & Type */}
              {step === 1 && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                        Listing Type
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        {["Sale", "Rent"].map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setFormData((prev) => ({ ...prev, listingType: t }))}
                            className={`py-3 rounded-xl border text-sm font-bold transition duration-150 cursor-pointer ${formData.listingType === t
                                ? "bg-[#0028b8] border-[#0028b8] text-white shadow-xs"
                                : "bg-[#f8fafc] border-slate-200 text-slate-600 hover:border-slate-300"
                              }`}
                          >
                            For {t}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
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
                                ? "bg-[#0028b8] border-[#0028b8] text-white shadow-xs"
                                : "bg-[#f8fafc] border-slate-200 text-slate-600 hover:border-slate-300"
                              }`}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                      Property Sub-Type
                    </label>
                    <select
                      name="propertyType"
                      value={formData.propertyType}
                      onChange={handleInputChange}
                      className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium text-slate-900 focus:bg-white focus:outline-none focus:border-[#0028b8] transition"
                    >
                      {propertyTypes.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                      Listing Title
                    </label>
                    <input
                      type="text"
                      name="title"
                      placeholder="e.g. Luxury 3 BHK flat with park view"
                      value={formData.title}
                      onChange={handleInputChange}
                      className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#0028b8] transition"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                        Price (₹)
                      </label>
                      <input
                        type="number"
                        name="price"
                        placeholder="e.g. 7500000"
                        value={formData.price}
                        onChange={handleInputChange}
                        className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#0028b8] transition"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                        {formData.listingType === "Sale" ? "Booking/Token Amount (₹)" : "Monthly Deposit (₹)"}
                      </label>
                      <input
                        type={formData.listingType === "Sale" ? "number" : "text"}
                        name={formData.listingType === "Sale" ? "tokenAmount" : "deposit"}
                        placeholder={formData.listingType === "Sale" ? "e.g. 50000" : "e.g. 2 months"}
                        value={formData.listingType === "Sale" ? formData.tokenAmount : formData.deposit}
                        onChange={handleInputChange}
                        className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#0028b8] transition"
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
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                        Select City
                      </label>
                      <select
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium text-slate-900 focus:bg-white focus:outline-none focus:border-[#0028b8] transition"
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
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                        Select Locality
                      </label>
                      <select
                        name="locality"
                        value={formData.locality}
                        onChange={handleInputChange}
                        disabled={!formData.city || loadingLocalities}
                        className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium text-slate-900 focus:bg-white focus:outline-none focus:border-[#0028b8] transition disabled:opacity-50"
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

                  {/* Associated Project Dropdown + Configurations + Request New Project */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                        Associated Project (Optional)
                      </label>
                      <select
                        name="project"
                        value={formData.project}
                        onChange={handleInputChange}
                        disabled={!formData.city || loadingProjects}
                        className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium text-slate-900 focus:bg-white focus:outline-none focus:border-[#0028b8] transition disabled:opacity-50"
                      >
                        <option value="">
                          {loadingProjects ? "Loading projects..." : "-- Independent / No Project --"}
                        </option>
                        {projects.map((p) => (
                          <option key={p._id} value={p._id}>
                            {p.name}{p.developer ? ` (${p.developer})` : ""}
                          </option>
                        ))}
                        <option value="__NEW__">+ Project not listed? Add New Project Details</option>
                      </select>
                    </div>

                    {/* Project Configurations (BHK & Sizes Autofill) */}
                    {selectedProjectObj && projectConfigurations.length > 0 && (
                      <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200/80 space-y-3">
                        <div>
                          <span className="text-[11px] font-bold uppercase tracking-wider text-[#0028b8] block mb-2">
                            Available Units in {selectedProjectObj.name} — Select BHK &amp; Size
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {projectConfigurations.map((cfg, idx) => {
                              const isSel = Number(formData.bhk) === Number(cfg.bhk);
                              return (
                                <button
                                  key={`${cfg.bhk}-${idx}`}
                                  type="button"
                                  onClick={() => {
                                    if (cfg.sizes?.length === 1) {
                                      applyProjectSizePreset(cfg.sizes[0], cfg.bhk);
                                    } else {
                                      setFormData((prev) => ({ ...prev, bhk: String(cfg.bhk) }));
                                    }
                                  }}
                                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                                    isSel
                                      ? "bg-[#0028b8] text-white border-[#0028b8]"
                                      : "bg-white text-slate-700 border-slate-200 hover:border-[#0028b8]"
                                  }`}
                                >
                                  {cfg.bhk} BHK
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {selectedConfig?.sizes?.length > 0 && (
                          <div>
                            <span className="text-[11px] font-semibold text-slate-600 block mb-2">
                              Available Sizes for {selectedConfig.bhk} BHK (auto-fills specs):
                            </span>
                            <div className="flex flex-wrap gap-2">
                              {selectedConfig.sizes.map((sz, sIdx) => {
                                const isSelSize =
                                  Number(formData.areaValue) === Number(sz.areaValue) &&
                                  (formData.areaUnit || "Sq-Ft") === (sz.areaUnit || "Sq-Ft");
                                return (
                                  <button
                                    key={`${sz.areaValue}-${sz.areaUnit}-${sIdx}`}
                                    type="button"
                                    onClick={() => applyProjectSizePreset(sz)}
                                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                                      isSelSize
                                        ? "bg-slate-900 text-white border-slate-900"
                                        : "bg-white text-slate-700 border-slate-200 hover:border-[#0028b8]"
                                    }`}
                                  >
                                    {sz.areaValue} {sz.areaUnit || "Sq-Ft"}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* New Project Request Form */}
                    {formData.project === "__NEW__" && (
                      <div className="p-5 rounded-2xl bg-[#f8fafc] border border-blue-200 space-y-4">
                        <div>
                          <span className="text-xs font-extrabold uppercase tracking-wider text-[#0028b8]">
                            New Project Details
                          </span>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Admin approval par yeh project bhi create ho jayega aur aapki property usse link ho jayegi.
                          </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                              Project Name *
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. Gaur City 2"
                              value={formData.requestedProject.name}
                              onChange={(e) =>
                                setFormData((prev) => ({
                                  ...prev,
                                  requestedProject: { ...prev.requestedProject, name: e.target.value },
                                }))
                              }
                              className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0028b8]"
                              required
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                              Builder / Developer
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. Gaurs Group"
                              value={formData.requestedProject.developer}
                              onChange={(e) =>
                                setFormData((prev) => ({
                                  ...prev,
                                  requestedProject: { ...prev.requestedProject, developer: e.target.value },
                                }))
                              }
                              className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0028b8]"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                              Construction Status
                            </label>
                            <select
                              value={formData.requestedProject.constructionStatus}
                              onChange={(e) =>
                                setFormData((prev) => ({
                                  ...prev,
                                  requestedProject: {
                                    ...prev.requestedProject,
                                    constructionStatus: e.target.value,
                                  },
                                }))
                              }
                              className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:outline-none focus:border-[#0028b8]"
                            >
                              <option value="Ready to Move">Ready to Move</option>
                              <option value="Under Construction">Under Construction</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                              Project Note (Optional)
                            </label>
                            <input
                              type="text"
                              placeholder="Short overview or landmark"
                              value={formData.requestedProject.description}
                              onChange={(e) =>
                                setFormData((prev) => ({
                                  ...prev,
                                  requestedProject: {
                                    ...prev.requestedProject,
                                    description: e.target.value,
                                  },
                                }))
                              }
                              className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#0028b8]"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                        Area Dimensions Value
                      </label>
                      <input
                        type="number"
                        name="areaValue"
                        placeholder="e.g. 1200"
                        value={formData.areaValue}
                        onChange={handleInputChange}
                        className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#0028b8] transition"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                        Area Unit
                      </label>
                      <select
                        name="areaUnit"
                        value={formData.areaUnit}
                        onChange={handleInputChange}
                        className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium text-slate-900 focus:bg-white focus:outline-none focus:border-[#0028b8] transition"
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
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                          BHK Count
                        </label>
                        <input
                          type="number"
                          name="bhk"
                          placeholder="e.g. 3"
                          value={formData.bhk}
                          onChange={handleInputChange}
                          className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#0028b8] transition"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                        Bathrooms
                      </label>
                      <input
                        type="number"
                        name="bathrooms"
                        placeholder="e.g. 2"
                        value={formData.bathrooms}
                        onChange={handleInputChange}
                        className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#0028b8] transition"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                        Balconies
                      </label>
                      <input
                        type="number"
                        name="balconies"
                        placeholder="e.g. 2"
                        value={formData.balconies}
                        onChange={handleInputChange}
                        className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#0028b8] transition"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                        Floor Number
                      </label>
                      <input
                        type="number"
                        name="floor"
                        placeholder="e.g. 4"
                        value={formData.floor}
                        onChange={handleInputChange}
                        className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#0028b8] transition"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                        Parking Spots
                      </label>
                      <input
                        type="number"
                        name="parking"
                        placeholder="e.g. 1"
                        value={formData.parking}
                        onChange={handleInputChange}
                        className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#0028b8] transition"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                        Furnishing Status
                      </label>
                      <select
                        name="furnishingStatus"
                        value={formData.furnishingStatus}
                        onChange={handleInputChange}
                        className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium text-slate-900 focus:bg-white focus:outline-none focus:border-[#0028b8] transition"
                      >
                        {["Unfurnished", "Semi-Furnished", "Fully-Furnished", ""].map((opt) => (
                          <option key={opt} value={opt}>
                            {opt || "-- Not Specified --"}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                        Property Facing Direction
                      </label>
                      <input
                        type="text"
                        name="facing"
                        placeholder="e.g. North-East"
                        value={formData.facing}
                        onChange={handleInputChange}
                        className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#0028b8] transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                      Property Description
                    </label>
                    <textarea
                      name="description"
                      rows={4}
                      placeholder="Enter key details, features, or nearby locations of your property..."
                      value={formData.description}
                      onChange={handleInputChange}
                      className="w-full bg-[#f8fafc] border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-[#0028b8] transition resize-none"
                    />
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                        Amenities &amp; Features
                      </label>
                      {selectedProjectObj && (
                        <span className="text-[11px] font-semibold text-[#0028b8] bg-blue-50 px-2.5 py-0.5 rounded-full">
                          Fixed by {selectedProjectObj.name}
                        </span>
                      )}
                    </div>
                    {selectedProjectObj ? (
                      formData.amenities.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {formData.amenities.map((a) => (
                            <span
                              key={a}
                              className="px-3.5 py-2 rounded-xl border bg-blue-50 border-[#0028b8]/40 text-[#0028b8] text-xs font-semibold"
                            >
                              ✓ {a}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-500 italic">
                          No amenities configured for this project.
                        </p>
                      )
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                        {AMENITIES_OPTIONS.map((a) => (
                          <button
                            key={a}
                            type="button"
                            onClick={() => handleAmenityToggle(a)}
                            className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition text-left duration-150 cursor-pointer ${formData.amenities.includes(a)
                                ? "bg-blue-50 border-[#0028b8] text-[#0028b8]"
                                : "bg-[#f8fafc] border-slate-200 text-slate-600 hover:border-slate-300"
                              }`}
                          >
                            {formData.amenities.includes(a) ? `✓ ${a}` : a}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* STEP 4: Images & Submit */}
              {step === 4 && (
                <div className="space-y-6 animate-fadeIn">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                      Upload Property Images (Max 5)
                    </label>
                    <input
                      id="property-image-input"
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      disabled={formData.images.length >= 5 || uploadingImages}
                    />
                    <label htmlFor="property-image-input" className="block mt-1">
                      <div className="flex justify-center px-6 pt-5 pb-6 border-2 border-slate-200 border-dashed rounded-2xl bg-[#f8fafc] hover:border-[#0028b8] transition cursor-pointer">
                        <div className="space-y-1 text-center">
                          <svg
                            className="mx-auto h-12 w-12 text-slate-400"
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
                          <div className="flex text-sm text-slate-500 justify-center">
                            <span className="font-bold text-[#0028b8]">
                              {uploadingImages ? "Uploading images to Cloudflare..." : "Click to select images"}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400">PNG, JPG, WEBP up to 5MB (Max 5 images)</p>
                        </div>
                      </div>
                    </label>
                  </div>

                  {formData.images.length > 0 && (
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mt-4">
                      {formData.images.map((img, idx) => (
                        <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-slate-200">
                          <img src={img} alt="Property preview" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => removeImage(idx)}
                            className="absolute top-1 right-1 bg-red-600/90 text-white rounded-full p-1 hover:bg-red-700 transition cursor-pointer"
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
                  <div className="bg-[#f8fafc] border border-slate-200/80 rounded-2xl p-5 mt-6">
                    <h3 className="text-sm font-bold mb-3 text-slate-900">Listing Contact Information</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-500">
                      <div>
                        <span className="font-semibold text-slate-400 block uppercase tracking-wider mb-0.5">Owner Name</span>
                        <span className="text-sm text-slate-900 font-bold">{customer?.name}</span>
                      </div>
                      <div>
                        <span className="font-semibold text-slate-400 block uppercase tracking-wider mb-0.5">Owner Phone</span>
                        <span className="text-sm text-slate-900 font-bold">{customer?.phone}</span>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-4 italic">
                      Note: Your property listing will display these contact credentials to the admin.
                    </p>
                  </div>

                  {postingCharge > 0 && (
                    <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-5 mt-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                      <div>
                        <h3 className="text-sm font-bold text-[#0028b8]">Property Listing Fee</h3>
                        <p className="text-xs text-slate-600 mt-1">
                          A one-time charge is applicable to register and submit your property listing.
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-slate-500 text-xs block font-semibold uppercase tracking-wider mb-0.5">Listing Fee</span>
                        <span className="text-lg font-extrabold text-slate-900">₹{postingCharge.toLocaleString("en-IN")}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Actions Buttons Panel */}
              <div className="flex justify-between items-center pt-8 border-t border-slate-100">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="px-6 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-sm font-bold text-slate-700 transition duration-150 cursor-pointer"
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
                    className="px-6 py-2.5 rounded-xl bg-[#0028b8] hover:bg-[#001f8f] text-sm font-bold text-white transition duration-150 cursor-pointer shadow-xs"
                  >
                    Next
                  </button>
                ) : (
                  <button
                    key="btn-submit"
                    type="submit"
                    disabled={submitting}
                    className="px-8 py-3 rounded-xl bg-[#0028b8] hover:bg-[#001f8f] text-sm font-bold text-white transition duration-150 cursor-pointer disabled:opacity-50 shadow-sm"
                  >
                    {submitting ? "Submitting..." : postingCharge > 0 ? `Pay & Submit Property` : "Submit Property"}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
