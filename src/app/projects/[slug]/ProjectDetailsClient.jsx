"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import EnquiryModal from "@/components/EnquiryModal";
import { useAuth } from "@/components/AuthContext";
import PhoneInTalkOutlinedIcon from "@mui/icons-material/PhoneInTalkOutlined";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import { buildCitySearchPath, buildPropertyPath } from "@/lib/seo";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import ApartmentOutlinedIcon from "@mui/icons-material/ApartmentOutlined";
import EngineeringOutlinedIcon from "@mui/icons-material/EngineeringOutlined";
import VerifiedOutlinedIcon from "@mui/icons-material/VerifiedOutlined";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

export default function ProjectDetailsClient({
  initialProject,
  initialProjectUnits = [],
  initialRelatedProperties = [],
}) {
  const project = initialProject;
  const projectUnits = initialProjectUnits;
  const relatedProperties = initialRelatedProperties;

  const [selectedUnitBhk, setSelectedUnitBhk] = useState("ALL");
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [pendingBrochureDownload, setPendingBrochureDownload] = useState(false);
  const { customer, setShowLoginModal } = useAuth();
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [showFullDesc, setShowFullDesc] = useState(false);
  const [activeSectionTab, setActiveSectionTab] = useState("overview");

  useEffect(() => {
    const ids = ["overview", "details", "units", "info"];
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

  const imagesList =
    Array.isArray(project.images) && project.images.length > 0
      ? project.images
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

  const citySlug = project.city?.slug || "noida";
  const citySaleHref = buildCitySearchPath("Sale", citySlug);
  const locationSuffix = [project.locality?.name, project.city?.name].filter(Boolean).join(", ");

  const formatPrice = (num) => {
    if (!num) return "On Request";
    if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)} Cr`;
    if (num >= 100000) return `₹${(num / 100000).toFixed(2)} Lakh`;
    return `₹${Number(num).toLocaleString("en-IN")}`;
  };

  const configurations = Array.isArray(project.configurations) ? project.configurations : [];
  const availableUnitBhks = Array.from(
    new Set(projectUnits.map((u) => u.bhk).filter((b) => b !== null && b !== undefined))
  ).sort((a, b) => Number(a) - Number(b));

  const visibleUnits =
    selectedUnitBhk === "ALL"
      ? projectUnits
      : projectUnits.filter((u) => Number(u.bhk) === Number(selectedUnitBhk));

  return (
    <div className="bg-transparent min-h-screen pb-20 w-full">
      {/* Breadcrumbs Navigation */}
      <nav
        aria-label="Breadcrumb"
        className="w-full lg:w-[85%] mx-auto px-4 sm:px-6 pt-5 pb-3 text-xs text-slate-500 font-medium flex flex-wrap items-center gap-2"
      >
        <Link href="/" className="hover:text-[#0028b8] transition">Home</Link>
        <span>&gt;</span>
        <Link href={citySaleHref} className="hover:text-[#0028b8] transition">
          Projects in {project.city?.name || "City"}
        </Link>
        <span>&gt;</span>
        <span className="text-slate-900 font-semibold truncate">{project.name}</span>
      </nav>

      {/* Top Bento Photo Gallery */}
      <div className="w-full lg:w-[85%] mx-auto px-4 sm:px-6">
        {imagesList.length >= 2 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            {/* Large Main Left Image */}
            <div className="lg:col-span-6 relative h-[280px] sm:h-[380px] lg:h-[420px] rounded-2xl overflow-hidden bg-slate-100 group">
              <img
                src={mainImage}
                alt={`${project.name}${locationSuffix ? ` in ${locationSuffix}` : ""}`}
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
                      alt={`${project.name}${locationSuffix ? ` in ${locationSuffix}` : ""} - Photo ${slotIdx + 1}`}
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
              alt={`${project.name}${locationSuffix ? ` in ${locationSuffix}` : ""}`}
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
            <div className="sticky top-[80px] z-30 bg-white/95 backdrop-blur-md pt-3 flex items-center gap-6 border-b border-slate-200 overflow-x-auto">
              {[
                { id: "overview", label: "OVERVIEW" },
                { id: "details", label: "DESCRIPTION" },
                { id: "units", label: "UNITS & CONFIGURATIONS" },
                { id: "info", label: "PROJECT INFO" },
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
                  {project.name}
                </h1>
                <p className="text-slate-500 text-sm font-medium mt-1.5 flex items-center gap-1.5">
                  <LocationOnOutlinedIcon sx={{ fontSize: 17 }} className="text-slate-400 shrink-0" />
                  <span>
                    {project.locality?.name || "Local Area"}
                    {project.city?.name ? `, ${project.city.name}` : ""}
                  </span>
                </p>
              </div>

              {/* Clean Inline Specs Bar */}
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
              <h2 className="text-lg font-bold text-slate-900 mb-3">Overview</h2>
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
              <h2 className="text-lg font-bold text-slate-900 mb-4">Project Information</h2>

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
                        {project.locality?.name || "-"}
                        {project.city?.name ? `, ${project.city.name}` : ""}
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

            {/* Units & Floor Configurations Section */}
            {(configurations.length > 0 || projectUnits.length > 0) && (
              <>
                <div className="relative border-t border-slate-200 my-7">
                  <span className="absolute -top-[1.5px] left-0 w-9 h-[2.5px] bg-[#0028b8] rounded-full" />
                </div>

                <div id="section-units" className="scroll-mt-24 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-lg font-bold text-slate-900">Available Units</h2>

                    {availableUnitBhks.length > 1 && (
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedUnitBhk("ALL")}
                          className={`px-3 py-1 rounded-full text-xs font-bold border transition cursor-pointer ${selectedUnitBhk === "ALL"
                            ? "bg-[#0028b8] text-white border-[#0028b8]"
                            : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                            }`}
                        >
                          All
                        </button>
                        {availableUnitBhks.map((b) => (
                          <button
                            key={b}
                            type="button"
                            onClick={() => setSelectedUnitBhk(String(b))}
                            className={`px-3 py-1 rounded-full text-xs font-bold border transition cursor-pointer ${Number(selectedUnitBhk) === Number(b)
                              ? "bg-[#0028b8] text-white border-[#0028b8]"
                              : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                              }`}
                          >
                            {b} BHK
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Configured BHK & Size Cards */}
                  {configurations.length > 0 && (() => {
                    const flatSizes = configurations.flatMap((cfg) =>
                      (cfg.sizes && cfg.sizes.length > 0 ? cfg.sizes : [{}]).map((sz, sIdx) => ({
                        bhk: cfg.bhk,
                        sz,
                        key: `${cfg.bhk}-${sz.areaValue || sIdx}-${sIdx}`,
                      }))
                    );
                    if (flatSizes.length === 0) return null;

                    return (
                      <div className="grid grid-cols-3 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                        {flatSizes.map(({ bhk, sz, key }) => {
                          const areaLabel = sz.areaValue
                            ? `${sz.areaValue} ${sz.areaUnit || "Sq-Ft"}`
                            : "Standard Size";
                          return (
                            <div
                              key={key}
                              onClick={() =>
                                setSelectedUnitBhk(
                                  Number(selectedUnitBhk) === Number(bhk) ? "ALL" : String(bhk)
                                )
                              }
                              className="group flex flex-col items-center cursor-pointer"
                            >
                              {/* Top tab merged into card */}
                              <span className="relative z-10 -mb-px px-5 py-1 rounded-t-xl bg-[#0028b8] text-white text-xs font-bold tracking-wide">
                                {bhk} BHK
                              </span>

                              {/* Clean white rectangle with blue border */}
                              <div className="w-full bg-white rounded-2xl border-2 border-[#0028b8] px-4 py-6 flex items-center justify-center shadow-sm group-hover:shadow-md group-hover:bg-[#f8faff] transition-all duration-200">
                                <p className="text-base font-extrabold text-slate-900 tracking-tight">
                                  {areaLabel}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}

                  {/* Compact Listed Units Grid */}
                  {projectUnits.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {visibleUnits.map((unit) => {
                        const unitUrl = buildPropertyPath({
                          ...unit,
                          locality: unit.locality || project.locality,
                          city: unit.city || project.city,
                        });
                        const unitImg =
                          Array.isArray(unit.images) && unit.images.length > 0
                            ? unit.images[0]
                            : imagesList[0];

                        return (
                          <Link
                            key={unit._id}
                            href={unitUrl}
                            className="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden hover:border-blue-200 hover:shadow-lg transition-all duration-300 flex flex-col"
                          >
                            <div className="relative h-36 bg-slate-100 overflow-hidden shrink-0">
                              <img
                                src={unitImg}
                                alt={unit.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                loading="lazy"
                              />
                              {unit.listingType && (
                                <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#0028b8] text-white text-[10px] font-bold">
                                  For {unit.listingType}
                                </span>
                              )}
                            </div>

                            <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
                              <div>
                                <h3 className="font-bold text-sm text-slate-900 line-clamp-1 group-hover:text-[#0028b8] transition-colors">
                                  {unit.title}
                                </h3>
                                <div className="flex flex-wrap gap-1.5 mt-2">
                                  {unit.bhk && (
                                    <span className="px-2 py-0.5 rounded-md bg-[#f4f7ff] border border-blue-100/80 text-[11px] font-semibold text-slate-700">
                                      {unit.bhk} BHK
                                    </span>
                                  )}
                                  {unit.areaValue && (
                                    <span className="px-2 py-0.5 rounded-md bg-[#f4f7ff] border border-blue-100/80 text-[11px] font-semibold text-slate-700">
                                      {unit.areaValue} {unit.areaUnit}
                                    </span>
                                  )}
                                  {unit.floor && (
                                    <span className="px-2 py-0.5 rounded-md bg-[#f4f7ff] border border-blue-100/80 text-[11px] font-semibold text-slate-700">
                                      Floor {unit.floor}
                                    </span>
                                  )}
                                </div>
                              </div>

                              <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                                <span className="text-sm font-extrabold text-slate-900">
                                  {formatPrice(unit.price)}
                                  {unit.listingType === "Rent" && (
                                    <span className="text-[11px] font-medium text-slate-500">/mo</span>
                                  )}
                                </span>
                                <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-[#0028b8] border border-blue-200/80 text-[11px] font-bold group-hover:bg-[#0028b8] group-hover:text-white transition">
                                  Details →
                                </span>
                              </div>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              </>
            )}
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
                  Curated residential project in {project.locality?.name || ""}
                  {project.city?.name ? `, ${project.city.name}` : ""}.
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
                <div className={project.brochure ? "grid grid-cols-2 gap-2.5" : "flex flex-col"}>
                  <button
                    type="button"
                    onClick={() => {
                      if (!customer) {
                        setShowLoginModal(true);
                        return;
                      }
                      setPendingBrochureDownload(false);
                      setEnquiryOpen(true);
                    }}
                    className="w-full py-3 border border-[#0028b8] text-[#0028b8] hover:bg-blue-50/50 text-sm font-bold rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <PhoneInTalkOutlinedIcon sx={{ fontSize: 18 }} />
                    <span>Contact</span>
                  </button>
                  {project.brochure && (
                    <button
                      type="button"
                      onClick={() => {
                        if (!customer) {
                          setShowLoginModal(true);
                          return;
                        }
                        setPendingBrochureDownload(true);
                        setEnquiryOpen(true);
                      }}
                      className="w-full py-3 border border-[#0028b8] text-[#0028b8] hover:bg-blue-50/50 text-sm font-bold rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <DownloadOutlinedIcon sx={{ fontSize: 18 }} />
                      <span>Brochure</span>
                    </button>
                  )}
                </div>
                <Link
                  href={citySaleHref}
                  className="w-full py-3.5 bg-[#0028b8] hover:bg-[#001f8f] text-white text-sm font-bold rounded-xl transition flex items-center justify-center shadow-sm"
                >
                  Explore Properties in {project.city?.name || "City"} →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* RELATED PROPERTIES SECTION */}
      {relatedProperties.length > 0 && (
        <section className="w-full lg:w-[85%] mx-auto px-4 sm:px-6 mt-16 pt-10 border-t border-slate-200/80">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                Related <span className="text-[#0028b8]">Properties</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Similar verified homes and curated listings in {project.city?.name || "this city"}
              </p>
            </div>
            {project.city?.slug && (
              <Link
                href={citySaleHref}
                className="text-xs font-bold text-[#0028b8] hover:underline shrink-0"
              >
                View all in {project.city.name} →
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
      {/* Mobile Fixed Bottom Action Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-3 shadow-[0_-8px_24px_rgba(15,23,42,0.08)]">
        <div className={project.brochure ? "grid grid-cols-2 gap-2.5" : "flex flex-col"}>
          <button
            type="button"
            onClick={() => {
              if (!customer) {
                setShowLoginModal(true);
                return;
              }
              setPendingBrochureDownload(false);
              setEnquiryOpen(true);
            }}
            className="w-full py-3 border border-[#0028b8] text-[#0028b8] hover:bg-blue-50/50 text-sm font-bold rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <PhoneInTalkOutlinedIcon sx={{ fontSize: 18 }} />
            <span>Contact</span>
          </button>
          {project.brochure && (
            <button
              type="button"
              onClick={() => {
                if (!customer) {
                  setShowLoginModal(true);
                  return;
                }
                setPendingBrochureDownload(true);
                setEnquiryOpen(true);
              }}
              className="w-full py-3 bg-[#0028b8] hover:bg-[#001f8f] text-white text-sm font-bold rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <DownloadOutlinedIcon sx={{ fontSize: 18 }} />
              <span>Brochure</span>
            </button>
          )}
        </div>
      </div>

      {/* Project Enquiry Modal */}
      <EnquiryModal
        open={enquiryOpen}
        onClose={() => {
          setEnquiryOpen(false);
          setPendingBrochureDownload(false);
        }}
        projectId={project._id}
        enquiryType="Enquiry"
        onSuccess={() => {
          if (pendingBrochureDownload && project.brochure) {
            window.open(project.brochure, "_blank", "noopener,noreferrer");
            setPendingBrochureDownload(false);
          }
        }}
      />
    </div>
  );
}
