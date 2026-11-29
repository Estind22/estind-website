"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import apiClient, { API_ROUTES } from "@/lib/api";
import { useAuth } from "@/components/AuthContext";
import { useCart } from "@/components/CartContext";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";

export default function SubcategoryServicesPage() {
  const params = useParams();
  const { customer, setShowLoginModal } = useAuth();
  const { addToCart, cartItems, setCartOpen } = useCart();

  const [city, setCity] = useState(null);
  const [subcategory, setSubcategory] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Parse [slug] format e.g. "bathroom-cleaning-in-noida"
  const rawSlug = params?.slug || "";
  const lastInIndex = rawSlug.lastIndexOf("-in-");
  const subcategorySlug = lastInIndex !== -1 ? rawSlug.substring(0, lastInIndex) : rawSlug;
  const citySlug = lastInIndex !== -1 ? rawSlug.substring(lastInIndex + 4) : "";

  const handleAddToCartClick = (service) => {
    if (!customer) {
      setShowLoginModal(true);
      return;
    }
    addToCart(service, city);
  };

  useEffect(() => {
    if (!subcategorySlug || !citySlug) {
      setError("Invalid services URL parameters.");
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      try {
        // 1. Fetch city details
        const cityRes = await apiClient.get(API_ROUTES.CITY_BY_SLUG(citySlug));
        const cityObj = cityRes.data?.data;
        if (!cityObj) {
          throw new Error(`City '${citySlug}' not found.`);
        }
        setCity(cityObj);

        // 2. Fetch subcategory details
        const subRes = await apiClient.get(API_ROUTES.SERVICE_SUBCATEGORY_BY_SLUG(subcategorySlug));
        const subcategoryObj = subRes.data?.data;
        if (!subcategoryObj) {
          throw new Error(`Subcategory '${subcategorySlug}' not found.`);
        }
        setSubcategory(subcategoryObj);

        // 3. Fetch services under this subcategory filtered by city
        const servicesRes = await apiClient.get(API_ROUTES.SERVICES, {
          params: { active: true, subcategory: subcategoryObj._id, city: cityObj._id }
        });
        const mappedServices = servicesRes.data?.data?.services || [];

        setServices(mappedServices);
      } catch (err) {
        console.error("Error loading services for route", err);
        setError(err.message || "Failed to load services.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [subcategorySlug, citySlug]);

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-24 bg-white">
        <div className="w-12 h-12 border-4 border-blue-100 border-t-[#0028b8] rounded-full animate-spin mb-4" />
        <p className="text-slate-500 font-medium text-sm">Loading local services...</p>
      </div>
    );
  }

  if (error || !city || !subcategory) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center py-24 px-4 bg-[#f8fafc]">
        <span className="text-5xl mb-4">⚠️</span>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Service Route Error</h2>
        <p className="text-slate-500 max-w-md mb-6 text-sm">{error || "Could not resolve service matching."}</p>
        <Link
          href="/services"
          className="px-6 py-2.5 rounded-full bg-[#0028b8] text-white hover:bg-[#001f8f] text-sm font-semibold transition"
        >
          Back to Services
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-[#edf2fa] via-[#f1f5f9] to-[#e6eef9] flex-1 w-full pb-20">
      <div className="w-full lg:w-[85%] mx-auto px-4 sm:px-6 pt-6">
        {/* Breadcrumbs */}
        <nav className="text-xs text-slate-500 font-semibold mb-6 flex flex-wrap gap-2 items-center">
          <Link href="/" className="hover:text-[#0028b8] transition">Home</Link>
          <span>&gt;</span>
          <Link href="/services" className="hover:text-[#0028b8] transition">Services</Link>
          <span>&gt;</span>
          <span className="text-slate-600">{city.name}</span>
          <span>&gt;</span>
          <span className="text-slate-900 font-bold">{subcategory.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: Sticky Subcategory Overview Card */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs p-6 space-y-5">
              {subcategory.image && (
                <div className="aspect-video w-full rounded-xl overflow-hidden bg-slate-100 border border-slate-100">
                  <img
                    src={subcategory.image}
                    alt={subcategory.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="space-y-2.5">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold bg-blue-50 text-[#0028b8] uppercase tracking-wider">
                  <LocationOnOutlinedIcon sx={{ fontSize: 14 }} />
                  {city.name} Local
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
                  {subcategory.name}
                </h1>
                <p className="text-slate-500 text-sm leading-relaxed">
                  Order verified {subcategory.name.toLowerCase()} services from local specialists near you. Reliable, transparent, and professional home care.
                </p>
              </div>

              {/* Quality Checklist */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="flex items-start gap-2.5">
                  <CheckCircleIcon sx={{ fontSize: 18 }} className="text-[#0028b8] mt-0.5 shrink-0" />
                  <p className="text-slate-600 text-xs font-semibold">Background-verified local professionals</p>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircleIcon sx={{ fontSize: 18 }} className="text-[#0028b8] mt-0.5 shrink-0" />
                  <p className="text-slate-600 text-xs font-semibold">Standardized tools &amp; safe products used</p>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircleIcon sx={{ fontSize: 18 }} className="text-[#0028b8] mt-0.5 shrink-0" />
                  <p className="text-slate-600 text-xs font-semibold">100% satisfaction guarantee</p>
                </div>
              </div>
            </div>
          </aside>

          {/* RIGHT COLUMN: Service Packages */}
          <div className="lg:col-span-8 space-y-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  Choose <span className="text-[#0028b8]">{subcategory.name}</span> Packages
                </h2>
                <span className="text-xs font-bold text-[#0028b8] bg-white border border-slate-200 px-3 py-1 rounded-full">
                  {services.length} {services.length === 1 ? "package" : "packages"}
                </span>
              </div>

              <div className="relative border-t border-slate-200/90">
                <span className="absolute -top-[1.5px] left-0 w-9 h-[2.5px] bg-[#0028b8] rounded-full" />
              </div>
            </div>

            {services.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 border border-slate-200 text-center py-16">
                <span className="text-4xl mb-3 block">⚙️</span>
                <h3 className="text-lg font-bold text-slate-900">No Packages Found</h3>
                <p className="text-slate-500 text-sm mt-1">
                  Currently, there are no specific {subcategory.name.toLowerCase()} packages active in <strong>{city.name}</strong>.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {services.map((service) => {
                  const cartItem = cartItems.find((item) => item.serviceId === service._id);

                  return (
                    <div
                      key={service._id}
                      className="bg-white rounded-2xl p-5 border border-slate-200/80 hover:border-blue-200 hover:shadow-lg transition-all duration-300 flex flex-col sm:flex-row gap-5 items-stretch"
                    >
                      {/* Content on the left */}
                      <div className="flex-1 flex flex-col justify-between order-2 sm:order-1">
                        <div className="space-y-1.5">
                          <h3 className="text-lg font-bold text-slate-900">{service.name}</h3>
                          <p className="text-slate-500 text-xs sm:text-sm leading-relaxed line-clamp-3">
                            {service.details || "Professional execution and verified details."}
                          </p>
                        </div>

                        <div className="flex items-center justify-between mt-5 pt-4 border-t border-slate-100">
                          <div>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                              Package Price
                            </span>
                            <span className="text-xl font-extrabold text-slate-900">
                              ₹{service.resolvedPrice}
                            </span>
                          </div>

                          {cartItem ? (
                            <button
                              type="button"
                              onClick={() => setCartOpen(true)}
                              className="px-5 py-2.5 rounded-xl bg-blue-50 text-[#0028b8] hover:bg-blue-100 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                            >
                              <ShoppingBagOutlinedIcon sx={{ fontSize: 16 }} />
                              <span>In Cart • View</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleAddToCartClick(service)}
                              className="px-5 py-2.5 rounded-xl bg-[#0028b8] text-white hover:bg-[#001f8f] text-xs font-bold transition shadow-xs cursor-pointer"
                            >
                              Add to Cart
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Image on the right */}
                      {service.image && (
                        <div className="w-full sm:w-40 h-36 rounded-xl overflow-hidden border border-slate-100 bg-slate-100 shrink-0 order-1 sm:order-2">
                          <img
                            src={service.image}
                            alt={service.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
