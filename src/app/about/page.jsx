"use client";

import React from "react";
import Link from "next/link";
import { useLocation } from "@/components/LocationContext";
import DownloadApp from "@/components/DownloadApp";
import LatestBlogs from "@/components/LatestBlogs";

import CompostIcon from "@mui/icons-material/Compost";
import DiamondIcon from "@mui/icons-material/Diamond";
import SpaIcon from "@mui/icons-material/Spa";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";

export default function AboutPage() {
  const { selectedCity } = useLocation();

  const cityName = selectedCity?.name || "Noida";
  const citySlug = (selectedCity?.slug || selectedCity?.name || "noida")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-");

  const explorePropertiesUrl = `/sale/properties-for-sale-in-${citySlug}`;

  return (
    <div className="w-full bg-transparent text-slate-800">
      {/* 1. Light Blue & White Hero Section */}
      <section className="bg-transparent py-12 lg:py-18">
        <div className="w-full lg:w-[85%] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left Content */}
            <div className="lg:col-span-6 space-y-5 text-left">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0028b8] bg-blue-50 px-3.5 py-1.5 rounded-full">
                About Estind • {cityName}
              </span>
              <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.12]">
                Redefining <span className="text-[#0028b8]">Sustainable</span> Luxury Living
              </h1>
              <p className="text-slate-600 text-base sm:text-lg leading-relaxed max-w-xl">
                Estind represents a new paradigm in residential luxury and home care: architectural masterpieces crafted in harmony with nature, paired with trusted services for your everyday living.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href={explorePropertiesUrl}
                  className="px-6 py-3 rounded-xl text-sm font-bold bg-[#0028b8] hover:bg-[#001f8f] text-white shadow-sm transition"
                >
                  Explore Properties →
                </Link>
                <Link
                  href="/services"
                  className="px-6 py-3 rounded-xl text-sm font-bold border border-slate-200 hover:border-[#0028b8] text-slate-700 hover:text-[#0028b8] bg-white transition"
                >
                  Home Services
                </Link>
              </div>
            </div>

            {/* Right Image */}
            <div className="lg:col-span-6 flex justify-center">
              <div className="w-full max-w-[600px] rounded-3xl bg-gradient-to-br from-[#edf2fa] to-[#e6eef9] p-6 sm:p-8 border border-slate-200/80">
                <img
                  src="/about1.png"
                  alt="Estind Sustainable Luxury Villa Hero"
                  className="w-full h-auto object-contain"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Our Story & Vision Section */}
      <section id="our-story" className="py-16 lg:py-20 bg-[#f8fafc] border-b border-slate-200/80">
        <div className="w-full lg:w-[85%] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left Image */}
            <div className="lg:col-span-5 order-2 lg:order-1">
              <div className="relative rounded-3xl overflow-hidden shadow-lg border border-slate-200/80 bg-white group">
                <img
                  src="/about2.png"
                  alt="Modern sustainable architecture landscape"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
            </div>

            {/* Right Text */}
            <div className="lg:col-span-7 space-y-5 text-left order-1 lg:order-2">
              <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#0028b8] bg-blue-50 px-3.5 py-1.5 rounded-full">
                Our Vision &amp; Story
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Where Nature Meets <span className="text-[#0028b8]">Bespoke Architecture</span>
              </h2>
              <p className="text-slate-600 leading-relaxed text-base">
                Founded with a visionary commitment to thoughtful urban living and powered by{" "}
                <span className="font-semibold text-slate-900">EcoVillage Management LLP</span>, Estind has grown into {cityName}’s trusted destination for verified properties and reliable home services.
              </p>
              <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
                Every project and property we curate reflects quality engineering, transparent pricing, and long-term comfort—backed by end-to-end home care so your space always feels like home.
              </p>
              <div className="grid grid-cols-3 gap-6 pt-5 border-t border-slate-200">
                <div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-[#0028b8]">500+</p>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-1">Happy Residents</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-[#0028b8]">100%</p>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-1">Verified Listings</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-[#0028b8]">12+</p>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-1">Design Awards</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Core Values Section */}
      <section className="py-16 lg:py-20 bg-white/60 backdrop-blur-xs">
        <div className="w-full lg:w-[85%] mx-auto px-4 sm:px-6 text-center">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider text-[#0028b8] bg-blue-50">
            The Pillars of Our Craft
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-4">
            Built on <span className="text-[#0028b8]">Uncompromising</span> Principles
          </h2>
          <p className="max-w-2xl mx-auto text-slate-500 mt-3 text-sm sm:text-base leading-relaxed">
            We are dedicated to delivering verified homes and dependable services that elevate everyday living.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
            {/* Card 1 */}
            <div className="bg-[#f8fafc] p-7 rounded-2xl border border-slate-200/80 hover:border-blue-200 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 text-left group">
              <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-5 text-[#0028b8] group-hover:bg-[#0028b8] group-hover:text-white transition-all duration-300">
                <CompostIcon sx={{ fontSize: 24 }} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-[#0028b8] transition-colors">
                Eco-Sustainability
              </h3>
              <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
                Utilizing passive solar design, rain harvesting, and low-footprint building practices.
              </p>
            </div>

            {/* Card 2 */}
            <div className="bg-[#f8fafc] p-7 rounded-2xl border border-slate-200/80 hover:border-blue-200 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 text-left group">
              <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-5 text-[#0028b8] group-hover:bg-[#0028b8] group-hover:text-white transition-all duration-300">
                <DiamondIcon sx={{ fontSize: 24 }} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-[#0028b8] transition-colors">
                Luxury Craftsmanship
              </h3>
              <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
                Bespoke designs built with carefully curated, premium materials and modern interiors.
              </p>
            </div>

            {/* Card 3 */}
            <div className="bg-[#f8fafc] p-7 rounded-2xl border border-slate-200/80 hover:border-blue-200 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 text-left group">
              <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-5 text-[#0028b8] group-hover:bg-[#0028b8] group-hover:text-white transition-all duration-300">
                <SpaIcon sx={{ fontSize: 24 }} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-[#0028b8] transition-colors">
                Wellness &amp; Community
              </h3>
              <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
                Expansive community parks, green paths, and serene settings designed to nurture health.
              </p>
            </div>

            {/* Card 4 */}
            <div className="bg-[#f8fafc] p-7 rounded-2xl border border-slate-200/80 hover:border-blue-200 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 text-left group">
              <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-5 text-[#0028b8] group-hover:bg-[#0028b8] group-hover:text-white transition-all duration-300">
                <AutoAwesomeIcon sx={{ fontSize: 24 }} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-[#0028b8] transition-colors">
                Future Innovation
              </h3>
              <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
                Smart home integrations, EV readiness, and seamless digital booking for properties &amp; services.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Download Our Mobile App Section */}
      <DownloadApp />

      {/* 5. Latest Blogs Section */}
      <LatestBlogs />

      {/* 6. CTA Section */}
      <section className="py-14 bg-transparent">
        <div className="w-full lg:w-[85%] mx-auto px-4 sm:px-6">
          <div className="rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#001f8f] via-[#0028b8] to-[#003de6] text-white p-8 sm:p-12 text-center shadow-xl space-y-5">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight max-w-3xl mx-auto">
              Ready to Discover {cityName}’s Premier Living Spaces?
            </h2>
            <p className="text-blue-100 max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
              Schedule a private guided tour of our verified residences or book trusted home services today.
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <Link
                href={explorePropertiesUrl}
                className="px-7 py-3 rounded-xl text-sm font-bold bg-white text-[#0028b8] hover:bg-blue-50 shadow-md transition"
              >
                Schedule a Visit
              </Link>
              <Link
                href="/contact"
                className="px-7 py-3 rounded-xl text-sm font-bold bg-white/15 hover:bg-white/25 text-white border border-white/25 transition"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
