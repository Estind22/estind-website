"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import apiClient, { API_ROUTES } from "@/lib/api";
import { Button } from "@mui/material";
import { useAuth } from "@/components/AuthContext";
import EnquiryModal from "@/components/EnquiryModal";

export default function PropertyDetailsPage({ params: paramsPromise }) {
  const params = use(paramsPromise);
  const slug = params.slug;

  const { customer, setShowLoginModal } = useAuth();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showFullDesc, setShowFullDesc] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Enquiry modal trigger states
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquiryType, setEnquiryType] = useState("Enquiry");

  const router = useRouter();
  const [bookingInProgress, setBookingInProgress] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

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

      // 1. Open Razorpay modal directly
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "rzp_test_TLHNwYt7i5Fub0",
        amount: Math.round(amount * 100),
        currency: "INR",
        name: "Estind",
        description: `Pre-booking for ${property.title}`,
        handler: async function (response) {
          setBookingInProgress(true);
          try {
            // 2. Create and verify booking only AFTER successful payment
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
          color: "#000000",
        },
        modal: {
          ondismiss: function () {
            setBookingInProgress(false);
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      alert("Failed to initiate payment. Please try again.");
      setBookingInProgress(false);
    }
  };

  useEffect(() => {
    const fetchPropertyDetails = async () => {
      if (!slug) return;
      setLoading(true);
      setError(null);
      setActiveImageIndex(0);
      try {
        const res = await apiClient.get(API_ROUTES.PROPERTY_BY_SLUG(slug));
        setProperty(res.data?.data || res.data || null);
      } catch (err) {
        console.error("Failed to fetch property details", err);
        setError("We couldn't find the details for this property.");
      } finally {
        setLoading(false);
      }
    };

    fetchPropertyDetails();
  }, [slug]);

  const handleActionClick = (type) => {
    if (!customer) {
      setShowLoginModal(true);
    } else {
      setEnquiryType(type);
      setEnquiryOpen(true);
    }
  };

  const handleEnquirySuccess = (enquiryData) => {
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

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <div className="w-12 h-12 border-4 border-gray-200 border-t-black rounded-full animate-spin"></div>
        <p className="text-gray-500 font-semibold text-sm">Loading details...</p>
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <span className="text-5xl">⚠️</span>
        <h2 className="text-2xl font-bold text-gray-900 mt-4">Property Not Found</h2>
        <p className="text-gray-500 text-sm mt-2">{error || "This listing is unavailable or has been removed."}</p>
        <Link href="/" className="mt-6 inline-block px-5 py-2.5 bg-black text-white text-sm font-bold rounded-lg">
          Back to Home
        </Link>
      </div>
    );
  }

  const imagesList = Array.isArray(property.images) && property.images.length > 0 ? property.images : ["/hero_bg.png"];
  const mainImage = imagesList[activeImageIndex] || "/hero_bg.png";

  const handlePrevImage = () => {
    setActiveImageIndex((prev) => (prev === 0 ? imagesList.length - 1 : prev - 1));
  };

  const handleNextImage = () => {
    setActiveImageIndex((prev) => (prev === imagesList.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="bg-gray-50/40 min-h-screen pb-20">
      
      {/* Breadcrumbs Navigation */}
      <div className="bg-white border-b border-gray-100 py-3.5">
        <div className="max-w-7xl mx-auto px-4 text-xs sm:text-sm text-gray-500">
          <Link href="/" className="hover:text-black">Home</Link>
          <span className="mx-2">&gt;</span>
          <span className="hover:text-black capitalize">Property for {property.listingType} in {property.city?.name || "City"}</span>
          <span className="mx-2">&gt;</span>
          <span className="text-gray-900 font-medium">{property.areaValue} {property.areaUnit || "Sq-Ft"}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 mt-8">
        
        {/* Header segment */}
        <div className="mb-6">
          <p className="text-gray-500 text-xs sm:text-sm font-semibold tracking-wider">
            {property.locality?.name || "Local Area"}{property.city?.name ? `, ${property.city.name}` : ""}
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight mt-1.5">
            {property.title}
          </h1>
          <p className="text-gray-400 text-xs mt-1">
            Listing ID: #{property._id?.substring(18).toUpperCase() || "N/A"}
          </p>
        </div>

        {/* Grid Layout Container */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* Left Main Details Column */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Image Slider */}
            <div className="space-y-4">
              <div className="relative bg-gray-100 rounded-xl overflow-hidden shadow-sm aspect-video w-full">
                <img
                  src={mainImage}
                  alt={property.title}
                  className="w-full h-full object-cover"
                />
                
                {imagesList.length > 1 && (
                  <>
                    <button
                      onClick={handlePrevImage}
                      className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/85 text-white rounded-full p-2.5 transition duration-200 focus:outline-none backdrop-blur-sm z-10"
                      aria-label="Previous image"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>
                    <button
                      onClick={handleNextImage}
                      className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black/85 text-white rounded-full p-2.5 transition duration-200 focus:outline-none backdrop-blur-sm z-10"
                      aria-label="Next image"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                      </svg>
                    </button>

                    {/* Image indicator badge */}
                    <div className="absolute bottom-4 right-4 bg-black/70 text-white text-xs font-bold px-3 py-1.5 rounded-full backdrop-blur-sm z-10">
                      {activeImageIndex + 1} / {imagesList.length}
                    </div>
                  </>
                )}
              </div>

              {/* Thumbnails */}
              {imagesList.length > 1 && (
                <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-zinc-300">
                  {imagesList.map((img, idx) => {
                    const isActive = idx === activeImageIndex;
                    return (
                      <button
                        key={idx}
                        onClick={() => setActiveImageIndex(idx)}
                        className={`relative aspect-video w-20 sm:w-28 rounded-lg overflow-hidden border-2 flex-shrink-0 transition-all duration-200 ${
                          isActive ? "border-black scale-[1.02] shadow-sm" : "border-gray-200 hover:border-gray-400"
                        }`}
                      >
                        <img
                          src={img}
                          alt={`${property.title} - Thumbnail ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Description details */}
            <div className="bg-white p-6 rounded-xl border border-gray-200/80">
              <h3 className="text-lg font-bold text-gray-900 mb-3">Property Details</h3>
              <p className={`text-gray-600 text-sm leading-relaxed ${!showFullDesc && "line-clamp-4"}`}>
                {property.description || "No description provided for this property listing."}
              </p>
              {property.description && property.description.length > 250 && (
                <button
                  onClick={() => setShowFullDesc(!showFullDesc)}
                  className="mt-3 text-xs font-bold text-black border-b border-black pb-0.5 hover:text-neutral-700 transition"
                >
                  {showFullDesc ? "Read less" : "Read more"}
                </button>
              )}
            </div>

            {/* Specifications Matrix Grid */}
            <div className="bg-white p-6 rounded-xl border border-gray-200/80">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Property Information</h3>
              
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-sm">
                <div>
                  <span className="text-xs text-gray-400 block font-semibold uppercase tracking-wider">Listing Type</span>
                  <span className="font-bold text-gray-900 block mt-1">{property.listingType || "Sale"}</span>
                </div>

                <div>
                  <span className="text-xs text-gray-400 block font-semibold uppercase tracking-wider">Building Type</span>
                  <span className="font-bold text-gray-900 block mt-1">{property.sectorType || "Residential"}</span>
                </div>

                <div>
                  <span className="text-xs text-gray-400 block font-semibold uppercase tracking-wider">Property Type</span>
                  <span className="font-bold text-gray-900 block mt-1">{property.propertyType || "Apartment"}</span>
                </div>

                <div>
                  <span className="text-xs text-gray-400 block font-semibold uppercase tracking-wider">City</span>
                  <span className="font-bold text-gray-900 block mt-1">{property.city?.name || "-"}</span>
                </div>

                <div>
                  <span className="text-xs text-gray-400 block font-semibold uppercase tracking-wider">Locality</span>
                  <span className="font-bold text-gray-900 block mt-1">{property.locality?.name || "-"}</span>
                </div>

                {property.project && (
                  <div>
                    <span className="text-xs text-gray-400 block font-semibold uppercase tracking-wider">Project</span>
                    <span className="font-bold text-gray-900 block mt-1">{property.project.name || "-"}</span>
                  </div>
                )}

                <div>
                  <span className="text-xs text-gray-400 block font-semibold uppercase tracking-wider">Price</span>
                  <span className="font-bold text-gray-900 block mt-1">{formatPrice(property.price)}</span>
                </div>

                <div>
                  <span className="text-xs text-gray-400 block font-semibold uppercase tracking-wider">Area Size</span>
                  <span className="font-bold text-gray-900 block mt-1">{property.areaValue} {property.areaUnit}</span>
                </div>

                {property.facing && (
                  <div>
                    <span className="text-xs text-gray-400 block font-semibold uppercase tracking-wider">Facing</span>
                    <span className="font-bold text-gray-900 block mt-1">{property.facing}</span>
                  </div>
                )}

                {property.floor !== null && property.floor !== undefined && (
                  <div>
                    <span className="text-xs text-gray-400 block font-semibold uppercase tracking-wider">Floor</span>
                    <span className="font-bold text-gray-900 block mt-1">{property.floor}</span>
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* Right Action Sidebar Column */}
          <div className="space-y-4">
            
            {/* Price Box */}
            <div className="bg-white p-6 rounded-xl border border-gray-200/80 space-y-5">
              <div>
                <span className="text-2xl sm:text-3xl font-black text-gray-900">
                  {formatPrice(property.price)}
                </span>
                {property.listingType === "Rent" && (
                  <span className="text-gray-500 text-sm font-medium"> / month</span>
                )}
              </div>

              <div className="divide-y divide-gray-100 text-sm">
                <div className="py-2.5 flex justify-between">
                  <span className="text-gray-500">Area Value</span>
                  <span className="font-bold text-gray-900">{property.areaValue} {property.areaUnit}</span>
                </div>
                {property.facing && (
                  <div className="py-2.5 flex justify-between">
                    <span className="text-gray-500">Facing Direction</span>
                    <span className="font-bold text-gray-900">{property.facing}</span>
                  </div>
                )}
                <div className="py-2.5 flex justify-between">
                  <span className="text-gray-500">Status</span>
                  <span className="font-bold text-green-600">{property.bookingStatus}</span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-gray-500">Last Action</span>
                  <span className="text-gray-600 text-xs mt-0.5">{getRelativeTimeStr(property.createdAt)}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col gap-2.5">
                {(!property.bookingStatus || property.bookingStatus === "Available") && (
                  <button
                    disabled={bookingInProgress}
                    onClick={handlePreBookClick}
                    className="w-full py-3 bg-black hover:bg-zinc-800 text-white text-sm font-bold rounded-lg transition cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {bookingInProgress ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Initiating Booking...
                      </>
                    ) : (
                      `Pre book this property`
                    )}
                  </button>
                )}
                
                <button
                  onClick={() => handleActionClick("Enquiry")}
                  className="w-full py-3 border border-gray-300 text-black text-sm font-bold rounded-lg hover:bg-gray-50 transition cursor-pointer"
                >
                  Enquire Now
                </button>
                
                <button
                  onClick={() => handleActionClick("Call Request")}
                  className="w-full py-3 bg-[#0d5c46] hover:bg-[#093f30] text-white text-sm font-bold rounded-lg transition cursor-pointer"
                >
                  Request a Call
                </button>
              </div>
            </div>

          </div>

        </div>

      </div>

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
                className="flex-1 py-2.5 bg-black hover:bg-zinc-900 text-white rounded-lg text-sm font-bold transition cursor-pointer"
              >
                Confirm & Pay
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
