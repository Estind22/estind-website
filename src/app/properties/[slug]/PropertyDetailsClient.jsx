"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import apiClient, { API_ROUTES } from "@/lib/api";
import { useAuth } from "@/components/AuthContext";
import EnquiryModal from "@/components/EnquiryModal";
import { buildCitySearchPath, buildProjectPath, buildPropertyPath } from "@/lib/seo";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import BedOutlinedIcon from "@mui/icons-material/BedOutlined";
import BathtubOutlinedIcon from "@mui/icons-material/BathtubOutlined";
import SquareFootOutlinedIcon from "@mui/icons-material/SquareFootOutlined";
import ApartmentOutlinedIcon from "@mui/icons-material/ApartmentOutlined";
import ExploreOutlinedIcon from "@mui/icons-material/ExploreOutlined";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import BookmarkAddedOutlinedIcon from "@mui/icons-material/BookmarkAddedOutlined";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import PhoneInTalkOutlinedIcon from "@mui/icons-material/PhoneInTalkOutlined";

export default function PropertyDetailsClient({
  initialProperty,
  initialRelatedProperties = [],
}) {
  const { customer, setShowLoginModal } = useAuth();
  const router = useRouter();

  const property = initialProperty;
  const relatedProperties = initialRelatedProperties;

  const [showFullDesc, setShowFullDesc] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquiryType, setEnquiryType] = useState("Enquiry");
  const [bookingInProgress, setBookingInProgress] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [activeSectionTab, setActiveSectionTab] = useState("overview");

  useEffect(() => {
    const ids = ["overview", "details", "info"];
    const elements = ids
      .map((id) => ({ id, el: document.getElementById(`section-${id}`) }))
      .filter((item) => item.el);

    if (elements.length === 0) return;

    const handleScroll = () => {
      let current = elements[0].id;
      for (const item of elements) {
        if (item.el.getBoundingClientRect().top <= 160) {
          current = item.id;
        }
      }
      setActiveSectionTab(current);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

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

  const handlePreBookClick = () => {
    if (!customer) {
      setShowLoginModal(true);
      return;
    }
    setConfirmOpen(true);
  };

  const triggerRazorpayPayment = async () => {
    setBookingInProgress(true);
    try {
      const isLoaded = await loadRazorpayScript();
      if (!isLoaded) {
        alert("Failed to load payment gateway. Please check your internet connection.");
        setBookingInProgress(false);
        return;
      }

      const amount = property.tokenAmount || 10000;

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "rzp_test_TLHNwYt7i5Fub0",
        amount: Math.round(amount * 100),
        currency: "INR",
        name: "Estind",
        description: `Pre-booking for ${property.title}`,
        handler: async function (response) {
          setBookingInProgress(true);
          try {
            const verifyRes = await apiClient.post(`${API_ROUTES.PROPERTY_BOOKINGS}/book-after-payment`, {
              razorpay_payment_id: response.razorpay_payment_id,
              propertyId: property._id,
            });

            if (verifyRes.data?.success) {
              alert("Booking successful! This property has been reserved.");
              router.push("/profile");
            } else {
              alert("Booking verification failed.");
            }
          } catch (err) {
            alert(err.response?.data?.message || "Payment verification failed. Please contact support.");
          } finally {
            setBookingInProgress(false);
          }
        },
        prefill: {
          name: customer.name,
          contact: customer.phone,
        },
        theme: {
          color: "#0028b8",
        },
        modal: {
          ondismiss: function () {
            setBookingInProgress(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch {
      alert("Failed to initiate payment. Please try again.");
      setBookingInProgress(false);
    }
  };

  const handleActionClick = (type) => {
    if (!customer) {
      setShowLoginModal(true);
    } else {
      setEnquiryType(type);
      setEnquiryOpen(true);
    }
  };

  const handleEnquirySuccess = () => {
    // Handled visually in EnquiryModal success state panel
  };

  const formatPrice = (price) => {
    if (!price) return "Contact for Price";
    if (price >= 10000000) {
      return `₹ ${(price / 10000000).toFixed(2)} Cr.`;
    }
    if (price >= 100000) {
      return `₹ ${(price / 100000).toFixed(2)} L.`;
    }
    return `₹ ${price.toLocaleString("en-IN")}`;
  };

  const getRelativeTimeStr = (createdAt) => {
    if (!createdAt) return "Updated recently";
    const diffMs = new Date() - new Date(createdAt);
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays <= 0) return "Updated today";
    if (diffDays === 1) return "Updated 1 day ago";
    return `Updated ${diffDays} days ago`;
  };

  const imagesList =
    Array.isArray(property.images) && property.images.length > 0
      ? property.images
      : ["/hero_bg.png"];
  const mainImage = imagesList[activeImageIndex] || "/hero_bg.png";

  const handlePrevImage = () => {
    setActiveImageIndex((prev) => (prev === 0 ? imagesList.length - 1 : prev - 1));
  };

  const handleNextImage = () => {
    setActiveImageIndex((prev) => (prev === imagesList.length - 1 ? 0 : prev + 1));
  };

  const scrollToSection = (tabId) => {
    setActiveSectionTab(tabId);
    const el = document.getElementById(`section-${tabId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const locationSuffix = [property.locality?.name, property.city?.name].filter(Boolean).join(", ");
  const citySearchHref = property.city?.slug
    ? buildCitySearchPath(property.listingType || "Sale", property.city.slug)
    : null;

  return (
    <div className="bg-transparent min-h-screen pb-20 w-full">
      {/* Breadcrumbs Navigation */}
      <nav
        aria-label="Breadcrumb"
        className="w-full lg:w-[85%] mx-auto px-4 sm:px-6 pt-5 pb-3 text-xs text-slate-500 font-medium flex flex-wrap items-center gap-2"
      >
        <Link href="/" className="hover:text-[#0028b8] transition">Home</Link>
        <span>&gt;</span>
        {citySearchHref ? (
          <Link href={citySearchHref} className="capitalize hover:text-[#0028b8] transition">
            Property for {property.listingType} in {property.city?.name || "City"}
          </Link>
        ) : (
          <span className="capitalize">Property for {property.listingType} in {property.city?.name || "City"}</span>
        )}
        <span>&gt;</span>
        <span className="text-slate-900 font-semibold truncate">{property.title}</span>
      </nav>

      {/* Top Bento Photo Gallery */}
      <div className="w-full lg:w-[85%] mx-auto px-4 sm:px-6">
        {imagesList.length >= 2 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            {/* Large Main Left Image */}
            <div className="lg:col-span-6 relative h-[280px] sm:h-[380px] lg:h-[420px] rounded-2xl overflow-hidden bg-slate-100 group">
              <img
                src={mainImage}
                alt={`${property.title}${locationSuffix ? ` in ${locationSuffix}` : ""}`}
                onClick={() => setGalleryOpen(true)}
                className="w-full h-full object-cover cursor-pointer group-hover:scale-[1.02] transition-transform duration-500"
              />
              {property.propertyType && (
                <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-slate-900/75 backdrop-blur-md text-white text-[11px] font-bold">
                  {property.propertyType}
                </span>
              )}
              <button
                onClick={handlePrevImage}
                className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-slate-900 rounded-full p-2 shadow-md transition cursor-pointer"
                aria-label="Previous image"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button
                onClick={handleNextImage}
                className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-slate-900 rounded-full p-2 shadow-md transition cursor-pointer"
                aria-label="Next image"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>

            {/* Right 2x2 Thumbnail Grid */}
            <div className="lg:col-span-6 grid grid-cols-2 gap-3 relative">
              {[1, 2, 3, 4].map((slotIdx) => {
                const imgUrl = imagesList[slotIdx] || imagesList[slotIdx % imagesList.length];
                const isLastSlot = slotIdx === 4;
                return (
                  <div
                    key={slotIdx}
                    onClick={() => setActiveImageIndex(slotIdx < imagesList.length ? slotIdx : 0)}
                    className="relative h-[135px] sm:h-[184px] lg:h-[204px] rounded-2xl overflow-hidden bg-slate-100 cursor-pointer group"
                  >
                    <img
                      src={imgUrl}
                      alt={`${property.title}${locationSuffix ? ` in ${locationSuffix}` : ""} - Photo ${slotIdx + 1}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {isLastSlot && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setGalleryOpen(true);
                        }}
                        className="absolute bottom-3 right-3 bg-white hover:bg-slate-50 text-slate-900 px-3.5 py-2 rounded-xl text-xs font-bold shadow-lg border border-slate-200/80 transition cursor-pointer"
                      >
                        Show all photos ({imagesList.length})
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="relative h-[300px] sm:h-[420px] rounded-2xl overflow-hidden bg-slate-100">
            <img
              src={mainImage}
              alt={`${property.title}${locationSuffix ? ` in ${locationSuffix}` : ""}`}
              className="w-full h-full object-cover"
            />
          </div>
        )}
      </div>

      {/* Main Content + Sticky Right Sidebar */}
      <div className="w-full lg:w-[85%] mx-auto px-4 sm:px-6 mt-7">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* LEFT COLUMN (8 cols) */}
          <div className="lg:col-span-8">
            {/* Section Tabs */}
            <div className="sticky top-[80px] z-30 bg-white/95 backdrop-blur-md pt-3 flex items-center gap-6 border-b border-slate-200 overflow-x-auto">
              {[
                { id: "overview", label: "OVERVIEW" },
                { id: "details", label: "DESCRIPTION" },
                { id: "info", label: "PROPERTY INFO" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => scrollToSection(tab.id)}
                  className={`pb-3 text-xs font-bold tracking-wider whitespace-nowrap border-b-2 transition cursor-pointer ${activeSectionTab === tab.id
                    ? "border-[#0028b8] text-[#0028b8]"
                    : "border-transparent text-slate-500 hover:text-slate-900"
                    }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Overview Header Block */}
            <div id="section-overview" className="scroll-mt-24 pt-6 space-y-3">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight uppercase">
                  {property.title}
                </h1>
                <p className="text-slate-500 text-sm font-medium mt-1.5 flex items-center gap-1.5">
                  <LocationOnOutlinedIcon sx={{ fontSize: 17 }} className="text-slate-400 shrink-0" />
                  <span>
                    {property.locality?.name || "Local Area"}
                    {property.city?.name ? `, ${property.city.name}` : ""}
                  </span>
                  <span className="text-slate-300 mx-1">•</span>
                  <span className="text-xs text-slate-400">ID #{property._id?.substring(18).toUpperCase() || "N/A"}</span>
                </p>
              </div>

              {/* Clean Inline Specs Bar */}
              <div className="flex flex-wrap items-center gap-y-2 pt-2 text-xs sm:text-sm text-slate-600">
                {property.bhk && (
                  <span className="inline-flex items-center gap-1.5">
                    <BedOutlinedIcon sx={{ fontSize: 17 }} className="text-slate-400" />
                    <span><strong className="text-slate-900">{property.bhk}</strong> Beds</span>
                  </span>
                )}
                {property.bathrooms && (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="text-slate-300 mx-3">/</span>
                    <BathtubOutlinedIcon sx={{ fontSize: 16 }} className="text-slate-400" />
                    <span><strong className="text-slate-900">{property.bathrooms}</strong> Baths</span>
                  </span>
                )}
                {property.balconies !== null && property.balconies !== undefined && (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="text-slate-300 mx-3">/</span>
                    <span><strong className="text-slate-900">{property.balconies}</strong> {Number(property.balconies) === 1 ? "Balcony" : "Balconies"}</span>
                  </span>
                )}
                {property.areaValue && (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="text-slate-300 mx-3">/</span>
                    <SquareFootOutlinedIcon sx={{ fontSize: 16 }} className="text-slate-400" />
                    <span><strong className="text-slate-900">{property.areaValue}</strong> {property.areaUnit}</span>
                  </span>
                )}
                {property.floor !== null && property.floor !== undefined && (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="text-slate-300 mx-3">/</span>
                    <ApartmentOutlinedIcon sx={{ fontSize: 16 }} className="text-slate-400" />
                    <span><strong className="text-slate-900">Floor {property.floor}</strong></span>
                  </span>
                )}
                {property.facing && (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="text-slate-300 mx-3">/</span>
                    <ExploreOutlinedIcon sx={{ fontSize: 16 }} className="text-slate-400" />
                    <span><strong className="text-slate-900">{property.facing}</strong> Facing</span>
                  </span>
                )}
              </div>
            </div>

            {/* Section Divider with Blue Accent */}
            <div className="relative border-t border-slate-200 my-7">
              <span className="absolute -top-[1.5px] left-0 w-9 h-[2.5px] bg-[#0028b8] rounded-full" />
            </div>

            {/* Description details */}
            <div id="section-details" className="scroll-mt-24">
              <h2 className="text-lg font-bold text-slate-900 mb-3">Overview</h2>
              <p className={`text-slate-600 text-sm leading-relaxed ${!showFullDesc && "line-clamp-4"}`}>
                {property.description || "No description provided for this property listing."}
              </p>
              {property.description && property.description.length > 250 && (
                <button
                  onClick={() => setShowFullDesc(!showFullDesc)}
                  className="mt-3 text-xs font-bold text-[#0028b8] hover:underline cursor-pointer"
                >
                  {showFullDesc ? "Read less" : "Read more"}
                </button>
              )}
            </div>

            {/* Section Divider with Blue Accent */}
            <div className="relative border-t border-slate-200 my-7">
              <span className="absolute -top-[1.5px] left-0 w-9 h-[2.5px] bg-[#0028b8] rounded-full" />
            </div>

            {/* Property Information Box */}
            <div id="section-info" className="scroll-mt-24">
              <h2 className="text-lg font-bold text-slate-900 mb-4">Property Information</h2>

              <div className="bg-[#f6f7f9] rounded-2xl p-5 sm:p-6 border border-slate-200/60">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-5 text-sm">
                  <div className="flex items-start gap-2.5">
                    <CheckCircleIcon sx={{ fontSize: 18 }} className="text-[#0028b8] mt-0.5 shrink-0" />
                    <div>
                      <span className="text-[11px] text-slate-400 block font-bold uppercase tracking-wider">Listing Type</span>
                      <span className="font-bold text-slate-900 block mt-0.5">{property.listingType || "Sale"}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <CheckCircleIcon sx={{ fontSize: 18 }} className="text-[#0028b8] mt-0.5 shrink-0" />
                    <div>
                      <span className="text-[11px] text-slate-400 block font-bold uppercase tracking-wider">Sector Type</span>
                      <span className="font-bold text-slate-900 block mt-0.5">{property.sectorType || "Residential"}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <CheckCircleIcon sx={{ fontSize: 18 }} className="text-[#0028b8] mt-0.5 shrink-0" />
                    <div>
                      <span className="text-[11px] text-slate-400 block font-bold uppercase tracking-wider">Property Type</span>
                      <span className="font-bold text-slate-900 block mt-0.5">{property.propertyType || "Apartment"}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <CheckCircleIcon sx={{ fontSize: 18 }} className="text-[#0028b8] mt-0.5 shrink-0" />
                    <div>
                      <span className="text-[11px] text-slate-400 block font-bold uppercase tracking-wider">Location</span>
                      <span className="font-bold text-slate-900 block mt-0.5">
                        {property.locality?.name || "-"}
                        {property.city?.name ? `, ${property.city.name}` : ""}
                      </span>
                    </div>
                  </div>

                  {property.project && (
                    <div className="flex items-start gap-2.5">
                      <CheckCircleIcon sx={{ fontSize: 18 }} className="text-[#0028b8] mt-0.5 shrink-0" />
                      <div>
                        <span className="text-[11px] text-slate-400 block font-bold uppercase tracking-wider">Project</span>
                        {property.project.slug || property.project._id ? (
                          <Link
                            href={buildProjectPath(property.project)}
                            className="font-bold text-[#0028b8] hover:underline block mt-0.5"
                          >
                            {property.project.name || "View Project"}
                          </Link>
                        ) : (
                          <span className="font-bold text-slate-900 block mt-0.5">{property.project.name || "-"}</span>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="flex items-start gap-2.5">
                    <CheckCircleIcon sx={{ fontSize: 18 }} className="text-[#0028b8] mt-0.5 shrink-0" />
                    <div>
                      <span className="text-[11px] text-slate-400 block font-bold uppercase tracking-wider">Area Size</span>
                      <span className="font-bold text-slate-900 block mt-0.5">{property.areaValue} {property.areaUnit}</span>
                    </div>
                  </div>

                  {property.furnishingStatus && (
                    <div className="flex items-start gap-2.5">
                      <CheckCircleIcon sx={{ fontSize: 18 }} className="text-[#0028b8] mt-0.5 shrink-0" />
                      <div>
                        <span className="text-[11px] text-slate-400 block font-bold uppercase tracking-wider">Furnishing</span>
                        <span className="font-bold text-slate-900 block mt-0.5">{property.furnishingStatus}</span>
                      </div>
                    </div>
                  )}

                  {property.facing && (
                    <div className="flex items-start gap-2.5">
                      <CheckCircleIcon sx={{ fontSize: 18 }} className="text-[#0028b8] mt-0.5 shrink-0" />
                      <div>
                        <span className="text-[11px] text-slate-400 block font-bold uppercase tracking-wider">Facing</span>
                        <span className="font-bold text-slate-900 block mt-0.5">{property.facing}</span>
                      </div>
                    </div>
                  )}

                  {property.floor !== null && property.floor !== undefined && (
                    <div className="flex items-start gap-2.5">
                      <CheckCircleIcon sx={{ fontSize: 18 }} className="text-[#0028b8] mt-0.5 shrink-0" />
                      <div>
                        <span className="text-[11px] text-slate-400 block font-bold uppercase tracking-wider">Floor</span>
                        <span className="font-bold text-slate-900 block mt-0.5">{property.floor}</span>
                      </div>
                    </div>
                  )}

                  {property.bathrooms !== null && property.bathrooms !== undefined && (
                    <div className="flex items-start gap-2.5">
                      <CheckCircleIcon sx={{ fontSize: 18 }} className="text-[#0028b8] mt-0.5 shrink-0" />
                      <div>
                        <span className="text-[11px] text-slate-400 block font-bold uppercase tracking-wider">Bathrooms</span>
                        <span className="font-bold text-slate-900 block mt-0.5">{property.bathrooms}</span>
                      </div>
                    </div>
                  )}

                  {property.balconies !== null && property.balconies !== undefined && (
                    <div className="flex items-start gap-2.5">
                      <CheckCircleIcon sx={{ fontSize: 18 }} className="text-[#0028b8] mt-0.5 shrink-0" />
                      <div>
                        <span className="text-[11px] text-slate-400 block font-bold uppercase tracking-wider">Balconies</span>
                        <span className="font-bold text-slate-900 block mt-0.5">{property.balconies}</span>
                      </div>
                    </div>
                  )}

                  {property.parking !== null && property.parking !== undefined && Number(property.parking) > 0 && (
                    <div className="flex items-start gap-2.5">
                      <CheckCircleIcon sx={{ fontSize: 18 }} className="text-[#0028b8] mt-0.5 shrink-0" />
                      <div>
                        <span className="text-[11px] text-slate-400 block font-bold uppercase tracking-wider">Parking</span>
                        <span className="font-bold text-slate-900 block mt-0.5">{property.parking}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT STICKY SIDEBAR (4 cols) */}
          <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
            <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-[0_12px_36px_-6px_rgba(15,23,42,0.14),0_4px_12px_-4px_rgba(0,40,184,0.08)] space-y-5">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>For {property.listingType || "Sale"}</span>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-extrabold text-slate-900">
                    {formatPrice(property.price)}
                  </span>
                  {property.listingType === "Rent" && (
                    <span className="text-slate-500 text-sm font-medium">/ month</span>
                  )}
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  {property.tokenAmount
                    ? `Reserve with token amount of ₹${property.tokenAmount.toLocaleString("en-IN")}`
                    : "Taxes and registration additional as applicable"}
                </p>
              </div>

              {/* Promise Box */}
              {/*  <div className="bg-[#f8fafc] border border-slate-200/80 rounded-xl p-4 space-y-2">
                <p className="text-xs font-bold text-slate-900">Why book with Estind</p>
                <ul className="space-y-1.5 text-xs text-slate-600">
                  <li className="flex items-center gap-2">
                    <span className="text-[#0028b8] font-bold">✓</span>
                    <span>Verified properties &amp; transparent pricing</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-[#0028b8] font-bold">✓</span>
                    <span>Direct owner &amp; expert assistance</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-[#0028b8] font-bold">✓</span>
                    <span>Instant pre-booking &amp; site visits</span>
                  </li>
                </ul>
              </div>*/}

              {/*   <div className="divide-y divide-slate-100 text-sm">
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-500">Area</span>
                  <span className="font-bold text-slate-900">{property.areaValue} {property.areaUnit}</span>
                </div>
                {/*  {property.facing && (
                  <div className="py-2.5 flex justify-between">
                    <span className="text-slate-500">Facing</span>
                    <span className="font-bold text-slate-900">{property.facing}</span>
                  </div>
                )}*/}
              {/*  <div className="py-2.5 flex justify-between">
                  <span className="text-slate-500">Status</span>
                  <span className="font-bold text-emerald-600">{property.bookingStatus || "Available"}</span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-500">Updated</span>
                  <span className="text-slate-600 text-xs mt-0.5">{getRelativeTimeStr(property.createdAt)}</span>
              </div>
                </div>*/}

              {/* Action Buttons */}
              <div className="pt-1 flex flex-col gap-2.5">
                {(!property.bookingStatus || property.bookingStatus === "Available") && (
                  <button
                    disabled={bookingInProgress}
                    onClick={handlePreBookClick}
                    className="w-full py-3.5 bg-[#0028b8] hover:bg-[#001f8f] text-white text-sm font-bold rounded-xl transition cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm"
                  >
                    {bookingInProgress ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Initiating Booking...
                      </>
                    ) : (
                      <>
                        <BookmarkAddedOutlinedIcon sx={{ fontSize: 18 }} />
                        <span>Pre-book this property</span>
                      </>
                    )}
                  </button>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2">
                  <button
                    onClick={() => handleActionClick("Enquiry")}
                    className="w-full py-3 border border-slate-200 hover:border-[#0028b8] text-slate-800 hover:text-[#0028b8] text-sm font-bold rounded-xl hover:bg-blue-50/30 transition cursor-pointer flex items-center justify-center gap-2"
                  >
                    <WhatsAppIcon sx={{ fontSize: 18 }} className="text-emerald-600" />
                    <span>Enquire Now</span>
                  </button>

                  <button
                    onClick={() => handleActionClick("Call Request")}
                    className="w-full py-3 bg-blue-50 hover:bg-blue-100 text-[#0028b8] text-sm font-bold rounded-xl transition cursor-pointer flex items-center justify-center gap-2"
                  >
                    <PhoneInTalkOutlinedIcon sx={{ fontSize: 17 }} />
                    <span>Request a Call</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Properties Section */}
      {relatedProperties.length > 0 && (
        <section className="w-full lg:w-[85%] mx-auto px-4 sm:px-6 mt-14">
          <div className="relative border-t border-slate-200 mb-8">
            <span className="absolute -top-[1.5px] left-0 w-9 h-[2.5px] bg-[#0028b8] rounded-full" />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                Related <span className="text-[#0028b8]">Properties</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Similar homes and curated options you might also like
              </p>
            </div>
            {citySearchHref && (
              <Link
                href={citySearchHref}
                className="text-xs font-bold text-[#0028b8] hover:underline shrink-0"
              >
                View all in {property.city.name} →
              </Link>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {relatedProperties.map((rel) => {
              const relUrl = buildPropertyPath(rel);
              const relImg = Array.isArray(rel.images) && rel.images.length > 0 ? rel.images[0] : "/hero_bg.png";

              return (
                <Link
                  key={rel._id}
                  href={relUrl}
                  className="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden hover:border-blue-200 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 flex flex-col"
                >
                  <div className="relative h-40 bg-slate-100 overflow-hidden shrink-0">
                    <img
                      src={relImg}
                      alt={rel.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                    {rel.listingType && (
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#0028b8] text-white text-[10px] font-bold">
                        For {rel.listingType}
                      </span>
                    )}
                  </div>

                  <div className="p-3.5 flex-1 flex flex-col justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-sm text-slate-900 line-clamp-1 group-hover:text-[#0028b8] transition-colors">
                        {rel.title}
                      </h3>
                      <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                        {rel.locality?.name || "Local Area"}
                        {rel.city?.name ? `, ${rel.city.name}` : ""}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                      <span className="text-sm font-extrabold text-slate-900">
                        {formatPrice(rel.price)}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500 shrink-0">
                        {rel.bhk ? `${rel.bhk} BHK` : rel.propertyType}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* All Photos Lightbox Modal */}
      {galleryOpen && (
        <div
          className="fixed inset-0 bg-slate-950/90 z-50 flex flex-col items-center justify-center p-4 backdrop-blur-sm"
          onClick={() => setGalleryOpen(false)}
        >
          <div className="w-full max-w-5xl flex items-center justify-between text-white mb-4" onClick={(e) => e.stopPropagation()}>
            <span className="text-sm font-bold">
              {property.title} ({activeImageIndex + 1} / {imagesList.length})
            </span>
            <button
              type="button"
              onClick={() => setGalleryOpen(false)}
              className="px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer"
            >
              Close ✕
            </button>
          </div>

          <div className="relative w-full max-w-5xl aspect-video bg-black rounded-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <img src={mainImage} alt={property.title} className="w-full h-full object-contain" />
            {imagesList.length > 1 && (
              <>
                <button
                  onClick={handlePrevImage}
                  className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-slate-900 rounded-full p-2.5 shadow-lg cursor-pointer"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <button
                  onClick={handleNextImage}
                  className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-slate-900 rounded-full p-2.5 shadow-lg cursor-pointer"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </>
            )}
          </div>

          {imagesList.length > 1 && (
            <div className="flex gap-2.5 mt-4 overflow-x-auto max-w-5xl pb-2" onClick={(e) => e.stopPropagation()}>
              {imagesList.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`w-20 h-14 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer ${idx === activeImageIndex ? "border-white scale-105" : "border-transparent opacity-60 hover:opacity-100"
                    }`}
                >
                  <img src={img} alt={`Photo ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Enquiry Submission Dialog */}
      <EnquiryModal
        open={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
        propertyId={property._id}
        enquiryType={enquiryType}
        onSuccess={handleEnquirySuccess}
      />

      {/* Pre-book Confirmation Dialog */}
      {confirmOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5 border border-zinc-150 animate-in fade-in zoom-in duration-200">
            <div>
              <h3 className="text-xl font-bold text-zinc-900">Confirm Pre-booking</h3>
              <p className="text-sm text-zinc-500 mt-1">
                You are reserving <strong>{property.title}</strong>.
              </p>
            </div>

            <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-100 text-sm space-y-2">
              <div className="flex justify-between">
                <span className="text-zinc-500">Property Price</span>
                <span className="font-semibold text-zinc-800">{formatPrice(property.price)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-zinc-100">
                <span className="font-bold text-zinc-800">Token Amount to Pay</span>
                <span className="font-extrabold text-zinc-950 text-base">
                  ₹{(property.tokenAmount || 10000).toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setConfirmOpen(false)}
                className="flex-1 py-2.5 border border-zinc-300 rounded-lg text-sm font-bold text-zinc-700 hover:bg-zinc-50 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setConfirmOpen(false);
                  triggerRazorpayPayment();
                }}
                className="flex-1 py-2.5 bg-[#0028b8] hover:bg-[#001f8f] text-white rounded-xl text-sm font-bold transition cursor-pointer"
              >
                Confirm &amp; Pay
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
