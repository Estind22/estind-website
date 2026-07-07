"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import apiClient, { API_ROUTES } from "@/lib/api";
import { useAuth } from "@/components/AuthContext";
import { useCart } from "@/components/CartContext";

export default function SubcategoryServicesPage() {
  const params = useParams();
  const { customer, setShowLoginModal } = useAuth();
  const { addToCart, cartItems, updateQuantity } = useCart();

  const [city, setCity] = useState(null);
  const [subcategory, setSubcategory] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Parse [slug] format e.g. "bathroom-cleaning-in-noida"
  const rawSlug = params?.slug || "";
  const parts = rawSlug.split("-in-");
  const subcategorySlug = parts[0];
  const citySlug = parts[1];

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

        // 3. Fetch services under this subcategory
        const servicesRes = await apiClient.get(API_ROUTES.SERVICES, {
          params: { active: true, subcategory: subcategoryObj._id }
        });
        const servicesList = servicesRes.data?.data?.services || [];

        // Filter services containing pricing for this specific city
        const matchedCityServices = servicesList.filter((service) =>
          service.cityPricing.some(
            (cp) => (cp.city?._id || cp.city) === cityObj._id
          )
        );

        // Map resolved price details
        const mappedServices = matchedCityServices.map((service) => {
          const cityPriceObj = service.cityPricing.find(
            (cp) => (cp.city?._id || cp.city) === cityObj._id
          );
          return {
            ...service,
            resolvedPrice: cityPriceObj ? cityPriceObj.price : service.basePrice,
          };
        });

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
      <div className="flex-1 flex flex-col items-center justify-center py-20">
        <div className="w-12 h-12 border-4 border-black/20 border-t-black rounded-full animate-spin mb-4" />
        <p className="text-gray-500 font-medium">Loading local services...</p>
      </div>
    );
  }

  if (error || !city || !subcategory) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center py-20 px-4">
        <span className="text-5xl mb-4">⚠️</span>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Service Route Error</h2>
        <p className="text-gray-500 max-w-md mb-6">{error || "Could not resolve service matching."}</p>
        <Link
          href="/services"
          className="px-6 py-2.5 rounded-full bg-black text-white hover:bg-zinc-800 text-sm font-semibold transition"
        >
          Back to Services
        </Link>
      </div>
    );
  }

  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex-1 w-full">
      {/* Breadcrumbs */}
      <nav className="text-xs text-gray-400 font-semibold mb-6 flex gap-2 items-center">
        <Link href="/services" className="hover:text-black transition">Services</Link>
        <span>/</span>
        <span className="text-gray-600">{city.name}</span>
        <span>/</span>
        <span className="text-gray-900">{subcategory.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: Subcategory Details */}
        <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          <div className="bg-white rounded-md overflow-hidden border border-zinc-200 p-6 space-y-5">
            {subcategory.image && (
              <div className="aspect-video w-full rounded-md overflow-hidden bg-zinc-100 border border-zinc-200">
                <img
                  src={subcategory.image}
                  alt={subcategory.name}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold bg-zinc-100 text-zinc-800 uppercase tracking-wider">
                📍 {city.name} Local
              </span>
              <h1 className="text-3xl font-black text-zinc-950 tracking-tight leading-tight">
                {subcategory.name}
              </h1>
              <p className="text-zinc-500 text-sm leading-relaxed">
                Order verified {subcategory.name.toLowerCase()} services from local specialists near you. We ensure reliable, professional home care.
              </p>
            </div>

            {/* Quality Checklist */}
            <div className="pt-4 border-t border-zinc-100 space-y-3">
              <div className="flex items-start gap-3">
                <span className="text-emerald-600 text-base">✓</span>
                <p className="text-zinc-600 text-xs font-semibold">Background-verified local professionals</p>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-emerald-600 text-base">✓</span>
                <p className="text-zinc-600 text-xs font-semibold">Premium, standard tools & products used</p>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-emerald-600 text-base">✓</span>
                <p className="text-zinc-600 text-xs font-semibold">100% satisfaction guarantee or free rework</p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Services Packages */}
        <div className="lg:col-span-8 space-y-6">
          <h2 className="text-2xl font-black text-zinc-950 tracking-tight">
            Choose {subcategory.name} Packages
          </h2>

          {services.length === 0 ? (
            <div className="bg-white rounded-md p-8 border border-zinc-200 text-center py-16">
              <span className="text-4xl mb-3 block">⚙️</span>
              <h3 className="text-lg font-bold text-gray-800">No Packages Found</h3>
              <p className="text-gray-500 text-sm mt-1">
                Currently, there are no specific {subcategory.name.toLowerCase()} packages active in <strong>{city.name}</strong>.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {services.map((service) => (
                <div
                  key={service._id}
                  className="bg-white rounded-md p-5 border border-zinc-200 hover:border-black/60 transition-all duration-300 flex flex-col sm:flex-row gap-5 items-stretch"
                >
                  {/* Content on the left */}
                  <div className="flex-1 flex flex-col justify-between order-2 sm:order-1">
                    <div className="space-y-1.5">
                      <h3 className="text-lg font-bold text-gray-900">{service.name}</h3>
                      <p className="text-zinc-500 text-xs leading-relaxed line-clamp-3">
                        {service.details || "Professional execution and verified details."}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-zinc-200/60">
                      <span className="text-xl font-black text-black">
                        ₹{service.resolvedPrice}
                      </span>
                      {(() => {
                        const cartItem = cartItems.find((item) => item.serviceId === service._id);
                        if (cartItem) {
                          return (
                            <button
                              disabled
                              className="px-5 py-2 rounded-full bg-zinc-100 text-zinc-400 border border-zinc-200 text-xs font-bold transition shadow-none cursor-not-allowed"
                            >
                              Added to Cart
                            </button>
                          );
                        }
                        return (
                          <button
                            onClick={() => handleAddToCartClick(service)}
                            className="px-5 py-2 rounded-full bg-black text-white hover:bg-zinc-800 text-xs font-bold transition shadow-md shadow-black/10 focus:outline-none"
                          >
                            Add to Cart
                          </button>
                        );
                      })()}
                    </div>
                  </div>

                  {/* Image on the right */}
                  {service.image && (
                    <div className="w-full sm:w-36 h-36 rounded-md overflow-hidden border border-zinc-200 shrink-0 order-1 sm:order-2">
                      <img
                        src={service.image}
                        alt={service.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
