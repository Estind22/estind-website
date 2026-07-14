"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import apiClient from "@/lib/api";
import { Chip, Box } from "@mui/material";

export default function ProjectDetailsPage({ params: paramsPromise }) {
  const params = use(paramsPromise);
  const slug = params.slug;

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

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
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <div className="w-12 h-12 border-4 border-gray-200 border-t-black rounded-full animate-spin"></div>
        <p className="text-gray-500 font-semibold text-sm">Loading details...</p>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <span className="text-5xl">🏢</span>
        <h2 className="text-2xl font-bold text-gray-900 mt-4">Project Not Found</h2>
        <p className="text-gray-500 text-sm mt-2">{error || "This project is unavailable or has been removed."}</p>
        <Link href="/" className="mt-6 inline-block px-5 py-2.5 bg-black text-white text-sm font-bold rounded-lg">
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

  return (
    <div className="bg-gray-50/40 min-h-screen pb-20">
      
      {/* Breadcrumbs Navigation */}
      <div className="bg-white border-b border-gray-100 py-3.5">
        <div className="max-w-7xl mx-auto px-4 text-xs sm:text-sm text-gray-500">
          <Link href="/" className="hover:text-black">Home</Link>
          <span className="mx-2">&gt;</span>
          <span className="hover:text-black">Projects in {project.city?.name || "City"}</span>
          <span className="mx-2">&gt;</span>
          <span className="text-gray-900 font-medium">{project.name}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 mt-8">
        
        {/* Header segment */}
        <div className="mb-6 flex justify-between items-start flex-wrap gap-4">
          <div>
            <p className="text-gray-500 text-xs sm:text-sm font-semibold tracking-wider uppercase">
              {project.developer || "Premium Builder"}
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight mt-1.5">
              {project.name}
            </h1>
            <p className="text-gray-400 text-xs mt-1">
              📍 {project.locality?.name || "Local Area"}{project.city?.name ? `, ${project.city.name}` : ""}
            </p>
          </div>
          {project.constructionStatus && (
            <Chip 
              label={project.constructionStatus} 
              color="primary"
              variant="filled"
              sx={{ fontWeight: "bold", fontSize: "0.85rem", height: 32, borderRadius: "4px", bgcolor: "black" }} 
            />
          )}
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
                  alt={project.name}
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
                          alt={`${project.name} - Thumbnail ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Description card */}
            <div className="bg-white p-6 rounded-xl border border-gray-200/80">
              <h3 className="text-lg font-bold text-gray-900 mb-3">Project Details</h3>
              <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">
                {project.description || "Detailed overview for this residential project is being updated by the builder."}
              </p>
            </div>

            {/* Project Information */}
            <div className="bg-white p-6 rounded-xl border border-gray-200/80">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Project Information</h3>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 text-sm">
                <div>
                  <span className="text-xs text-gray-400 block font-semibold uppercase tracking-wider">Developer / Builder</span>
                  <span className="font-bold text-gray-900 block mt-1">{project.developer || "Independent"}</span>
                </div>

                <div>
                  <span className="text-xs text-gray-400 block font-semibold uppercase tracking-wider">Construction Status</span>
                  <span className="font-bold text-gray-900 block mt-1">{project.constructionStatus || "Under Construction"}</span>
                </div>

                <div>
                  <span className="text-xs text-gray-400 block font-semibold uppercase tracking-wider">City</span>
                  <span className="font-bold text-gray-900 block mt-1">{project.city?.name || "-"}</span>
                </div>

                <div>
                  <span className="text-xs text-gray-400 block font-semibold uppercase tracking-wider">Locality</span>
                  <span className="font-bold text-gray-900 block mt-1">{project.locality?.name || "-"}</span>
                </div>

                {project.reraNo && (
                  <div>
                    <span className="text-xs text-gray-400 block font-semibold uppercase tracking-wider">RERA Registered Number</span>
                    <span className="font-bold text-gray-900 block mt-1">{project.reraNo}</span>
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* Right Action Sidebar Column */}
          <div className="space-y-4">
            
            {/* Developer Contact Card */}
            <div className="bg-white p-6 rounded-xl border border-gray-200/80 space-y-4">
              <h4 className="text-base font-bold text-gray-900">Developer Portfolio</h4>
              <p className="text-gray-500 text-xs leading-relaxed">
                Curated and built by <strong>{project.developer || "Premium Builder"}</strong>, offering premium architectural features in {project.city?.name || "your area"}.
              </p>
              <div className="pt-2">
                <Link
                  href="/"
                  className="w-full text-center py-3 block bg-black text-white hover:bg-neutral-900 text-sm font-bold rounded transition"
                >
                  Back to Home
                </Link>
              </div>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
