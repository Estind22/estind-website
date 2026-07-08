"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useLocation } from "@/components/LocationContext";
import { API_ROUTES } from "@/lib/api";
import BlogCard from "@/app/blogs/components/BlogCard";

// Import MUI Icons
import CompostIcon from "@mui/icons-material/Compost";
import DiamondIcon from "@mui/icons-material/Diamond";
import SpaIcon from "@mui/icons-material/Spa";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";

export default function AboutPage() {
  const { selectedCity } = useLocation();
  const [latestBlogs, setLatestBlogs] = useState([]);
  const [blogsLoading, setBlogsLoading] = useState(true);

  const cityName = selectedCity?.name || "Noida";
  const citySlug = (selectedCity?.slug || selectedCity?.name || "noida")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-");

  const explorePropertiesUrl = `/sale/properties-for-sale-in-${citySlug}`;

  useEffect(() => {
    async function fetchLatestBlogs() {
      try {
        const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";
        const res = await fetch(`${apiBase}${API_ROUTES.BLOGS}?status=published&limit=3`);
        if (res.ok) {
          const payload = await res.json();
          const blogs = Array.isArray(payload?.data?.blogs) ? payload.data.blogs : [];
          setLatestBlogs(blogs.slice(0, 3));
        }
      } catch (error) {
        console.error("Error fetching blogs in About Us:", error);
      } finally {
        setBlogsLoading(false);
      }
    }
    fetchLatestBlogs();
  }, []);

  return (
    <div className="w-full bg-[#fcfcfc] text-zinc-800 font-sans">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden py-16 lg:py-24 bg-gradient-to-b from-zinc-900 to-zinc-950 text-white">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Left Content */}
            <div className="lg:col-span-6 space-y-6 text-left">

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
                Redefining <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-amber-300">Sustainable</span> Luxury Living
              </h1>
              <p className="text-zinc-300 text-base sm:text-lg leading-relaxed max-w-xl">
                EcoVillage represents a new paradigm in residential luxury: architectural masterpieces crafted in complete harmony with nature. We build communities where eco-conscious design seamlessly blends with premium comfort.
              </p>
              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  href={explorePropertiesUrl}
                  className="px-6 py-3 rounded-full text-sm font-bold bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white shadow-lg hover:shadow-emerald-500/20 hover:-translate-y-0.5 transition-all duration-200"
                >
                  Explore Properties
                </Link>
              </div>
            </div>

            {/* Right Image */}
            <div className="lg:col-span-6 relative">
              <div className="relative mx-auto max-w-[750px] lg:max-w-none group flex justify-center">
                {/* Primary Transparent Image */}
                <div className="relative w-full max-w-[700px]">
                  <img
                    src="/about1.png"
                    alt="EcoVillage Sustainable Luxury Villa Hero"
                    className="w-full h-auto object-contain transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Our Story & Vision Section */}
      <section id="our-story" className="py-20 bg-white relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Left Image */}
            <div className="lg:col-span-5 order-2 lg:order-1">
              <div className="relative rounded-3xl overflow-hidden shadow-xl border border-zinc-100 bg-zinc-100 group">
                <img
                  src="/about2.png"
                  alt="Modern sustainable architecture landscape"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
              </div>
            </div>

            {/* Right Text */}
            <div className="lg:col-span-7 space-y-6 text-left order-1 lg:order-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full">
                OUR VISION & STORY
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-zinc-900 tracking-tight mt-2">
                Where Nature Meets Bespoke Architecture
              </h2>
              <p className="text-zinc-600 leading-relaxed text-base sm:text-lg">
                Founded with a visionary commitment to combat urban environmental degradation, Estind EcoVillage has grown into Noida’s most prestigious green real estate developer. We believe that true luxury does not require compromising our planet.
              </p>
              <p className="text-zinc-600 leading-relaxed">
                Every project is a testimony to engineering prowess: utilizing passive solar gains, carbon-negative building blocks, zero-emission materials, and local biodiversity integration. We do not just build apartments and villas; we develop self-sustaining ecosystem sanctuaries that foster health, tranquility, and lifelong wellness.
              </p>
              <div className="grid grid-cols-3 gap-6 pt-4 border-t border-zinc-100">
                <div>
                  <p className="text-3xl font-extrabold text-emerald-600">500+</p>
                  <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mt-1">Happy Residents</p>
                </div>
                <div>
                  <p className="text-3xl font-extrabold text-emerald-600">100%</p>
                  <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mt-1">Renewable Energy</p>
                </div>
                <div>
                  <p className="text-3xl font-extrabold text-emerald-600">12+</p>
                  <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mt-1">Design Awards</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Core Values Section */}
      <section className="py-24 bg-zinc-950 text-white relative overflow-hidden border-y border-zinc-800">
        {/* Modern grid graphic overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f2937_1px,transparent_1px),linear-gradient(to_bottom,#1f2937_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_80%,transparent_100%)] opacity-20 pointer-events-none" />

        {/* Soft glowing circles */}
        <div className="absolute top-1/4 left-10 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-10 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider text-emerald-400 bg-emerald-400/10 border border-emerald-400/20">
            THE PILLARS OF OUR CRAFT
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mt-4">
            Built on Uncompromising Principles
          </h2>
          <p className="max-w-2xl mx-auto text-zinc-400 mt-3 text-sm sm:text-base leading-relaxed">
            We are dedicated to constructing premium environments that offer next-generation living, balancing master craftsmanship with ecological preservation.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mt-16">
            {/* Card 1 */}
            <div className="bg-zinc-900/50 backdrop-blur-md p-8 rounded-2xl border border-zinc-800/80 shadow-2xl hover:border-emerald-500/40 hover:shadow-emerald-500/5 hover:-translate-y-1.5 transition-all duration-300 text-left group">
              <div className="w-14 h-14 bg-emerald-500/10 rounded-xl flex items-center justify-center mb-6 text-emerald-400 border border-emerald-500/20 group-hover:bg-emerald-500 group-hover:text-white transition-all duration-300">
                <CompostIcon sx={{ fontSize: 28 }} />
              </div>
              <h3 className="text-lg font-bold text-white mb-2 group-hover:text-emerald-400 transition-colors">Eco-Sustainability</h3>
              <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
                Utilizing passive solar design, rain harvesting, and zero-waste building architectures for low footprint.
              </p>
            </div>
            {/* Card 2 */}
            <div className="bg-zinc-900/50 backdrop-blur-md p-8 rounded-2xl border border-zinc-800/80 shadow-2xl hover:border-amber-500/40 hover:shadow-amber-500/5 hover:-translate-y-1.5 transition-all duration-300 text-left group">
              <div className="w-14 h-14 bg-amber-500/10 rounded-xl flex items-center justify-center mb-6 text-amber-400 border border-amber-500/20 group-hover:bg-amber-500 group-hover:text-white transition-all duration-300">
                <DiamondIcon sx={{ fontSize: 28 }} />
              </div>
              <h3 className="text-lg font-bold text-white mb-2 group-hover:text-amber-400 transition-colors">Luxury Craftsmanship</h3>
              <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
                Bespoke designs built with carefully curated, premium materials and state-of-the-art interior spaces.
              </p>
            </div>
            {/* Card 3 */}
            <div className="bg-zinc-900/50 backdrop-blur-md p-8 rounded-2xl border border-zinc-800/80 shadow-2xl hover:border-sky-500/40 hover:shadow-sky-500/5 hover:-translate-y-1.5 transition-all duration-300 text-left group">
              <div className="w-14 h-14 bg-sky-500/10 rounded-xl flex items-center justify-center mb-6 text-sky-400 border border-sky-500/20 group-hover:bg-sky-500 group-hover:text-white transition-all duration-300">
                <SpaIcon sx={{ fontSize: 28 }} />
              </div>
              <h3 className="text-lg font-bold text-white mb-2 group-hover:text-sky-400 transition-colors">Wellness & Community</h3>
              <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
                Expansive community parks, green paths, wellness centers, and serene settings designed to nurture health.
              </p>
            </div>
            {/* Card 4 */}
            <div className="bg-zinc-900/50 backdrop-blur-md p-8 rounded-2xl border border-zinc-800/80 shadow-2xl hover:border-violet-500/40 hover:shadow-violet-500/5 hover:-translate-y-1.5 transition-all duration-300 text-left group">
              <div className="w-14 h-14 bg-violet-500/10 rounded-xl flex items-center justify-center mb-6 text-violet-400 border border-violet-500/20 group-hover:bg-violet-500 group-hover:text-white transition-all duration-300">
                <AutoAwesomeIcon sx={{ fontSize: 28 }} />
              </div>
              <h3 className="text-lg font-bold text-white mb-2 group-hover:text-violet-400 transition-colors">Future Innovation</h3>
              <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
                Smart home integrations, private EV charging capabilities, solar energy systems, and high-tech safety measures.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Download Our Mobile App Section */}
      <section className="bg-[#e9ecef] py-16 lg:py-20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-6 text-left space-y-6">
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-zinc-900 tracking-tight leading-tight">
                Get Real Estate in your Mobile
              </h2>
              <p className="text-zinc-600 text-base sm:text-lg max-w-xl leading-relaxed">
                With our app, spend less time searching and more time at your dream home. Download and experience our mobile app now!
              </p>
              <div className="flex flex-row flex-wrap gap-4 pt-2">
                <a
                  href="#"
                  className="hover:scale-105 transition-transform duration-200"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img
                    src="/gp.png"
                    alt="Get it on Google Play"
                    className="h-[48px] w-auto object-contain rounded-lg"
                  />
                </a>
                <a
                  href="#"
                  className="hover:scale-105 transition-transform duration-200"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img
                    src="/ios.png"
                    alt="Download on the App Store"
                    className="h-[48px] w-auto object-contain rounded-lg"
                  />
                </a>
              </div>
            </div>

            {/* Right Image */}
            <div className="lg:col-span-6 flex justify-center lg:justify-end">
              <div className="relative max-w-[550px] w-full">
                <img
                  src="/about3.png"
                  alt="Estind Mobile App Mockups"
                  className="w-full h-auto object-contain drop-shadow-2xl"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Latest Blogs Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12">
            <div className="text-left">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full">
                NEWS & ARTICLES
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-zinc-900 tracking-tight mt-4">
                Latest Insights & Guides
              </h2>
              <p className="text-zinc-600 mt-2 text-sm sm:text-base max-w-xl">
                Stay updated with modern architectural trends, sustainable luxury developments, and real estate guidance.
              </p>
            </div>
            <Link
              href="/blogs"
              className="mt-4 md:mt-0 px-5 py-2.5 border border-zinc-200 rounded-full text-xs font-bold text-zinc-700 hover:bg-zinc-50 hover:border-zinc-300 transition-colors"
            >
              View All Articles →
            </Link>
          </div>

          {blogsLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-2 border-zinc-200 border-t-emerald-600 rounded-full animate-spin"></div>
            </div>
          ) : latestBlogs.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-zinc-200 rounded-2xl bg-zinc-50/50">
              <span className="text-3xl">📝</span>
              <p className="text-zinc-500 text-sm mt-3 font-semibold">No recent blog posts found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {latestBlogs.map((blog) => (
                <div key={blog._id || blog.slug} className="h-full">
                  <BlogCard blog={blog} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. CTA Section */}
      <section className="py-16 bg-gradient-to-br from-zinc-950 to-zinc-900 text-white text-center relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-4xl mx-auto px-4 relative z-10 space-y-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            Ready to Discover {cityName}’s Premier Sustainable Living Sanctuary?
          </h2>
          <p className="text-zinc-300 max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
            Experience the harmony of nature and absolute luxury. Schedule a private guided tour of our eco-residences and showroom models today.
          </p>
          <div className="pt-2">
            <Link
              href={explorePropertiesUrl}
              className="inline-block px-8 py-3.5 rounded-full text-sm font-bold bg-white text-zinc-900 hover:bg-zinc-100 shadow-xl hover:-translate-y-0.5 transition-all duration-200"
            >
              Schedule a Visit
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
