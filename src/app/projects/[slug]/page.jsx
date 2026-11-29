"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import apiClient from "@/lib/api";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import ApartmentOutlinedIcon from "@mui/icons-material/ApartmentOutlined";
import EngineeringOutlinedIcon from "@mui/icons-material/EngineeringOutlined";
import VerifiedOutlinedIcon from "@mui/icons-material/VerifiedOutlined";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

export default function ProjectDetailsPage({ params: paramsPromise }) {
  const params = use(paramsPromise);
  const slug = params.slug;

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [showFullDesc, setShowFullDesc] = useState(false);
  const [activeSectionTab, setActiveSectionTab] = useState("overview");

  useEffect(() => {
    const fetchProjectDetails = async () => {
      if (!slug) return;
      setLoading(true);
      setError(null);
      setActiveImageIndex(0);
      try {
        const res = await apiClient.get(`/projects/${slug}`);
        setProject(res.data?.data || res.data || null);
      } catch (err) {
        console.error("Failed to fetch project details", err);
        setError("We couldn't find the details for this project.");
      } finally {
        setLoading(false);
      }
    };

    fetchProjectDetails();
  }, [slug]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 bg-white">
        <div className="w-12 h-12 border-4 border-blue-100 border-t-[#0028b8] rounded-full animate-spin"></div>
        <p className="text-slate-500 font-semibold text-sm">Loading project details...</p>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <span className="text-5xl">🏢</span>
        <h2 className="text-2xl font-bold text-slate-900 mt-4">Project Not Found</h2>
        <p className="text-slate-500 text-sm mt-2">{error || "This project is unavailable or has been removed."}</p>
        <Link href="/" className="mt-6 inline-block px-5 py-2.5 bg-[#0028b8] text-white text-sm font-bold rounded-xl">
          Back to Home
        </Link>
      </div>
    );
  }

  const imagesList = Array.isArray(project.images) && project.images.length > 0 ? project.images : ["/hero_bg.png"];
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

  const citySlug = project.city?.slug || "noida";

  return (
    <div className="bg-white min-h-screen pb-20 w-full">
      {/* Breadcrumbs Navigation */}
      <div className="w-full lg:w-[85%] mx-auto px-4 sm:px-6 pt-5 pb-3 text-xs text-slate-500 font-medium flex flex-wrap items-center gap-2">
        <Link href="/" className="hover:text-[#0028b8] transition">Home</Link>
        <span>&gt;</span>
        <span>Projects in {project.city?.name || "City"}</span>
        <span>&gt;</span>
        <span className="text-slate-900 font-semibold truncate">{project.name}</span>
      </div>

      {/* Top Bento Photo Gallery */}
      <div className="w-full lg:w-[85%] mx-auto px-4 sm:px-6">
        {imagesList.length >= 2 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            {/* Large Main Left Image */}
            <div className="lg:col-span-6 relative h-[280px] sm:h-[380px] lg:h-[420px] rounded-2xl overflow-hidden bg-slate-100 group">
              <img
                src={mainImage}
                alt={project.name}
                onClick={() => setGalleryOpen(true)}
                className="w-full h-full object-cover cursor-pointer group-hover:scale-[1.02] transition-transform duration-500"
              />
              {project.constructionStatus && (
                <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-slate-900/75 backdrop-blur-md text-white text-[11px] font-bold">
                  {project.constructionStatus}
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
                      alt={`${project.name} - Photo ${slotIdx + 1}`}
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
              alt={project.name}
              className="w-full h-full object-cover"
            />
            {project.constructionStatus && (
              <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-slate-900/75 backdrop-blur-md text-white text-[11px] font-bold">
                {project.constructionStatus}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Main Content + Sticky Right Sidebar */}
      <div className="w-full lg:w-[85%] mx-auto px-4 sm:px-6 mt-7">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">

          {/* LEFT COLUMN (8 cols) */}
          <div className="lg:col-span-8">
            {/* Section Tabs */}
            <div className="flex items-center gap-6 border-b border-slate-200 overflow-x-auto">
              {[
                { id: "overview", label: "OVERVIEW" },
                { id: "details", label: "DESCRIPTION" },
                { id: "info", label: "PROJECT INFO" }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => scrollToSection(tab.id)}
                  className={`pb-3 text-xs font-bold tracking-wider whitespace-nowrap border-b-2 transition cursor-pointer ${
                    activeSectionTab === tab.id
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
                  {project.name}
                </h1>
                <p className="text-slate-500 text-sm font-medium mt-1.5 flex items-center gap-1.5">
                  <LocationOnOutlinedIcon sx={{ fontSize: 17 }} className="text-slate-400 shrink-0" />
                  <span>
                    {project.locality?.name || "Local Area"}{project.city?.name ? `, ${project.city.name}` : ""}
                  </span>
                </p>
              </div>

              {/* Clean Inline Specs Bar with Outlined Icons & Slashes */}
              <div className="flex flex-wrap items-center gap-y-2 pt-2 text-xs sm:text-sm text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <EngineeringOutlinedIcon sx={{ fontSize: 17 }} className="text-slate-400" />
                  <span><strong className="text-slate-900">{project.developer || "Premium Builder"}</strong></span>
                </span>
                {project.constructionStatus && (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="text-slate-300 mx-3">/</span>
                    <ApartmentOutlinedIcon sx={{ fontSize: 16 }} className="text-slate-400" />
                    <span><strong className="text-slate-900">{project.constructionStatus}</strong></span>
                  </span>
                )}
                {project.reraNo && (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="text-slate-300 mx-3">/</span>
                    <VerifiedOutlinedIcon sx={{ fontSize: 16 }} className="text-slate-400" />
                    <span>RERA: <strong className="text-slate-900">{project.reraNo}</strong></span>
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
              <h3 className="text-lg font-bold text-slate-900 mb-3">Overview</h3>
              <p className={`text-slate-600 text-sm leading-relaxed whitespace-pre-line ${!showFullDesc && "line-clamp-4"}`}>
                {project.description || "Detailed overview for this residential project is being updated by the builder."}
              </p>
              {project.description && project.description.length > 250 && (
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

            {/* Project Information Box */}
            <div id="section-info" className="scroll-mt-24">
              <h3 className="text-lg font-bold text-slate-900 mb-4">Project Information</h3>

              <div className="bg-[#f6f7f9] rounded-2xl p-5 sm:p-6 border border-slate-200/60">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-5 text-sm">
                  <div className="flex items-start gap-2.5">
                    <CheckCircleIcon sx={{ fontSize: 18 }} className="text-[#0028b8] mt-0.5 shrink-0" />
                    <div>
                      <span className="text-[11px] text-slate-400 block font-bold uppercase tracking-wider">Developer / Builder</span>
                      <span className="font-bold text-slate-900 block mt-0.5">{project.developer || "Independent"}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <CheckCircleIcon sx={{ fontSize: 18 }} className="text-[#0028b8] mt-0.5 shrink-0" />
                    <div>
                      <span className="text-[11px] text-slate-400 block font-bold uppercase tracking-wider">Construction Status</span>
                      <span className="font-bold text-slate-900 block mt-0.5">{project.constructionStatus || "Under Construction"}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <CheckCircleIcon sx={{ fontSize: 18 }} className="text-[#0028b8] mt-0.5 shrink-0" />
                    <div>
                      <span className="text-[11px] text-slate-400 block font-bold uppercase tracking-wider">Location</span>
                      <span className="font-bold text-slate-900 block mt-0.5">
                        {project.locality?.name || "-"}{project.city?.name ? `, ${project.city.name}` : ""}
                      </span>
                    </div>
                  </div>

                  {project.reraNo && (
                    <div className="flex items-start gap-2.5">
                      <CheckCircleIcon sx={{ fontSize: 18 }} className="text-[#0028b8] mt-0.5 shrink-0" />
                      <div>
                        <span className="text-[11px] text-slate-400 block font-bold uppercase tracking-wider">RERA Number</span>
                        <span className="font-bold text-slate-900 block mt-0.5">{project.reraNo}</span>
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
                  <span className="w-2 h-2 rounded-full bg-[#0028b8]" />
                  <span>{project.constructionStatus || "Featured Project"}</span>
                </div>
                <h3 className="text-xl font-extrabold text-slate-900">{project.developer || "Developer Portfolio"}</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Curated residential project in {project.locality?.name || ""}{project.city?.name ? `, ${project.city.name}` : ""}.
                </p>
              </div>

              <div className="bg-[#f8fafc] border border-slate-200/80 rounded-xl p-4 space-y-2">
                <p className="text-xs font-bold text-slate-900">Why explore with Estind</p>
                <ul className="space-y-1.5 text-xs text-slate-600">
                  <li className="flex items-center gap-2">
                    <span className="text-[#0028b8] font-bold">✓</span>
                    <span>Verified builder &amp; project details</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-[#0028b8] font-bold">✓</span>
                    <span>Guided site visits &amp; floor plan help</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-[#0028b8] font-bold">✓</span>
                    <span>Zero hidden charges</span>
                  </li>
                </ul>
              </div>

              <div className="pt-1 flex flex-col gap-2.5">
                <Link
                  href={`/sale/properties-for-sale-in-${citySlug}`}
                  className="w-full py-3.5 bg-[#0028b8] hover:bg-[#001f8f] text-white text-sm font-bold rounded-xl transition flex items-center justify-center shadow-sm"
                >
                  Explore Properties in {project.city?.name || "City"} →
                </Link>
                <Link
                  href="/contact"
                  className="w-full py-3 border border-slate-200 hover:border-[#0028b8] text-slate-800 hover:text-[#0028b8] text-sm font-bold rounded-xl hover:bg-blue-50/30 transition flex items-center justify-center"
                >
                  Contact Our Team
                </Link>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* All Photos Lightbox Modal */}
      {galleryOpen && (
        <div
          className="fixed inset-0 bg-slate-950/90 z-50 flex flex-col items-center justify-center p-4 backdrop-blur-sm"
          onClick={() => setGalleryOpen(false)}
        >
          <div className="w-full max-w-5xl flex items-center justify-between text-white mb-4" onClick={(e) => e.stopPropagation()}>
            <span className="text-sm font-bold">
              {project.name} ({activeImageIndex + 1} / {imagesList.length})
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
            <img src={mainImage} alt={project.name} className="w-full h-full object-contain" />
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
                  className={`w-20 h-14 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer ${
                    idx === activeImageIndex ? "border-white scale-105" : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  <img src={img} alt={`Photo ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
