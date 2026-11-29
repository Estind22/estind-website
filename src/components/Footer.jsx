"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useLocation } from "@/components/LocationContext";
import apiClient from "@/lib/api";
import InstagramIcon from "@mui/icons-material/Instagram";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import FacebookIcon from "@mui/icons-material/Facebook";
import YouTubeIcon from "@mui/icons-material/YouTube";
import TwitterIcon from "@mui/icons-material/Twitter";

export default function Footer() {
  const { selectedCity } = useLocation();
  const cityName = selectedCity?.name || "Noida";
  const citySlug = selectedCity?.slug || "noida";
  const [details, setDetails] = useState(null);

  useEffect(() => {
    const fetchFooterCompanyDetails = async () => {
      try {
        const res = await apiClient.get("/company-details");
        setDetails(res.data?.data || null);
      } catch (err) {
        console.error("Failed to load company details for footer", err);
      }
    };
    fetchFooterCompanyDetails();
  }, []);

  return (
    <footer className="bg-white text-slate-600 border-t border-slate-200 mt-0 w-full">
      {/* Dynamic SEO Link Directory */}
      <div className="bg-[#f8fafc] border-b border-slate-200/80 py-12">
        <div className="w-full px-4 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Column 1: Buy - Popular Searches */}
            <div className="space-y-3.5">
              <h4 className="text-xs font-bold text-[#0028b8] uppercase tracking-widest pb-2 border-b border-slate-200">
                Buy Popular Searches
              </h4>
              <ul className="space-y-2 text-[13px]">
                <li><a href={`/sale/properties-for-sale-in-${citySlug}`} className="hover:text-[#0028b8] transition-colors">Property in {cityName}</a></li>
                <li><a href={`/sale/properties-for-sale-in-${citySlug}?furnishingStatus=Fully-Furnished`} className="hover:text-[#0028b8] transition-colors">Gated Community Flats in {cityName}</a></li>
                <li><a href={`/sale/properties-for-sale-in-${citySlug}`} className="hover:text-[#0028b8] transition-colors">No Brokerage Flats in {cityName}</a></li>
                <li><a href={`/sale/properties-for-sale-in-${citySlug}?maxPrice=5000000`} className="hover:text-[#0028b8] transition-colors">Property under 50 Lakhs in {cityName}</a></li>
                <li><a href={`/sale/properties-for-sale-in-${citySlug}?bhk=2`} className="hover:text-[#0028b8] transition-colors">2 BHK Flats in {cityName}</a></li>
              </ul>
            </div>

            {/* Column 2: Buy - Property Type */}
            <div className="space-y-3.5">
              <h4 className="text-xs font-bold text-[#0028b8] uppercase tracking-widest pb-2 border-b border-slate-200">
                Buy Property Type
              </h4>
              <ul className="space-y-2 text-[13px]">
                <li><a href={`/sale/properties-for-sale-in-${citySlug}?propertyType=Apartment`} className="hover:text-[#0028b8] transition-colors">Flats in {cityName}</a></li>
                <li><a href={`/sale/properties-for-sale-in-${citySlug}?propertyType=Builder%20Floor`} className="hover:text-[#0028b8] transition-colors">Builder Floor in {cityName}</a></li>
                <li><a href={`/sale/properties-for-sale-in-${citySlug}?propertyType=Plot`} className="hover:text-[#0028b8] transition-colors">Plot in {cityName}</a></li>
                <li><a href={`/sale/properties-for-sale-in-${citySlug}?propertyType=Villa`} className="hover:text-[#0028b8] transition-colors">Villa in {cityName}</a></li>
                <li><a href={`/sale/properties-for-sale-in-${citySlug}?propertyType=Independent%20House`} className="hover:text-[#0028b8] transition-colors">Houses in {cityName}</a></li>
                <li><a href={`/sale/properties-for-sale-in-${citySlug}?sectorType=Commercial&propertyType=Shop`} className="hover:text-[#0028b8] transition-colors">Shop in {cityName}</a></li>
                <li><a href={`/sale/properties-for-sale-in-${citySlug}?sectorType=Commercial&propertyType=Office%20Space`} className="hover:text-[#0028b8] transition-colors">Office Space in {cityName}</a></li>
              </ul>
            </div>

            {/* Column 3: Rent - Popular Searches & Types */}
            <div className="space-y-3.5">
              <h4 className="text-xs font-bold text-[#0028b8] uppercase tracking-widest pb-2 border-b border-slate-200">
                Rent Popular Searches
              </h4>
              <ul className="space-y-2 text-[13px]">
                <li><a href={`/rent/properties-for-rent-in-${citySlug}`} className="hover:text-[#0028b8] transition-colors">Property for Rent in {cityName}</a></li>
                <li><a href={`/rent/properties-for-rent-in-${citySlug}?furnishingStatus=Fully-Furnished`} className="hover:text-[#0028b8] transition-colors">Furnished Flats for Rent</a></li>
                <li><a href={`/rent/properties-for-rent-in-${citySlug}?furnishingStatus=Fully-Furnished`} className="hover:text-[#0028b8] transition-colors">Gated Community Flats for Rent</a></li>
                <li><a href={`/rent/properties-for-rent-in-${citySlug}?propertyType=Builder%20Floor`} className="hover:text-[#0028b8] transition-colors">Builder Floor for Rent</a></li>
                <li><a href={`/rent/properties-for-rent-in-${citySlug}?propertyType=Apartment`} className="hover:text-[#0028b8] transition-colors">Flats for Rent in {cityName}</a></li>
                <li><a href={`/rent/properties-for-rent-in-${citySlug}?propertyType=PG`} className="hover:text-[#0028b8] transition-colors">Pg in {cityName}</a></li>
                <li><a href={`/rent/properties-for-rent-in-${citySlug}?propertyType=Villa`} className="hover:text-[#0028b8] transition-colors">Villa for Rent in {cityName}</a></li>
              </ul>
            </div>

            {/* Column 4: Rent - By BHK & Commercial */}
            <div className="space-y-3.5">
              <h4 className="text-xs font-bold text-[#0028b8] uppercase tracking-widest pb-2 border-b border-slate-200">
                Rent By BHK &amp; Commercial
              </h4>
              <ul className="space-y-2 text-[13px]">
                <li><a href={`/rent/properties-for-rent-in-${citySlug}?bhk=1`} className="hover:text-[#0028b8] transition-colors">1 RK/1 BHK for Rent</a></li>
                <li><a href={`/rent/properties-for-rent-in-${citySlug}?bhk=2`} className="hover:text-[#0028b8] transition-colors">2 BHK Flats for Rent</a></li>
                <li><a href={`/rent/properties-for-rent-in-${citySlug}?bhk=3`} className="hover:text-[#0028b8] transition-colors">3 BHK Flats for Rent</a></li>
                <li><a href={`/rent/properties-for-rent-in-${citySlug}?bhk=Studio`} className="hover:text-[#0028b8] transition-colors">Studio Apartments for Rent</a></li>
                <li><a href={`/rent/properties-for-rent-in-${citySlug}?sectorType=Commercial&propertyType=Office%20Space`} className="hover:text-[#0028b8] transition-colors">Office Space for Rent</a></li>
                <li><a href={`/rent/properties-for-rent-in-${citySlug}?sectorType=Commercial&propertyType=Shop`} className="hover:text-[#0028b8] transition-colors">Shop for Rent in {cityName}</a></li>
                <li><a href={`/rent/properties-for-rent-in-${citySlug}?sectorType=Commercial&propertyType=Coworking%20Space`} className="hover:text-[#0028b8] transition-colors">Coworking Space for Rent</a></li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer: Wide Left (Logo + Contact Info) + 2 Right Columns (Properties & Company) */}
      <div className="w-full px-4 sm:px-8 lg:px-12 py-14 md:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">

          {/* Left Wide Column: Brand + Contact Info + Socials */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            <div className="space-y-3">
              <Link href="/" className="flex items-center w-fit">
                <img src="/logo.png" alt="Estind Logo" className="h-12 w-auto shrink-0" />
              </Link>
              <p className="text-[15px] leading-relaxed text-slate-500 max-w-xl">
                Your gateway to verified residences, luxury villas, and trusted home &amp; repair services in {cityName}.
              </p>
            </div>

            {/* Clean Professional Contact Details */}
            <div className="space-y-2.5 text-sm text-slate-600 max-w-md pt-1">
              <div className="flex items-start gap-2.5">
                <svg className="w-4 h-4 text-[#0028b8] shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span className="leading-relaxed">
                  {details?.address || `Sector 62, ${cityName}, Uttar Pradesh, 201301`}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <a
                  href={`mailto:${details?.email || "info@estind.com"}`}
                  className="inline-flex items-center gap-2 hover:text-[#0028b8] transition-colors font-medium"
                >
                  <svg className="w-4 h-4 text-[#0028b8] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <span>{details?.email || "info@estind.com"}</span>
                </a>

                <a
                  href={`tel:${details?.phone || "+911204567890"}`}
                  className="inline-flex items-center gap-2 hover:text-[#0028b8] transition-colors font-medium"
                >
                  <svg className="w-4 h-4 text-[#0028b8] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.94.725l.548 2.2a1 1 0 01-.321.988l-1.305.98a10.582 10.582 0 004.872 4.872l.98-1.305a1 1 0 01.988-.321l2.2.548a1 1 0 01.725.94V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  <span>{details?.phone || "+91 120 4567890"}</span>
                </a>
              </div>
            </div>

            {/* Social Links dynamically rendered from API */}
            <div className="flex items-center gap-2.5 pt-1">
              {details?.instagramLink && (
                <a href={details.instagramLink} target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full bg-slate-100 hover:bg-[#0028b8] flex items-center justify-center text-slate-600 hover:text-white transition-colors">
                  <InstagramIcon className="w-4 h-4" />
                </a>
              )}
              {details?.linkedinLink && (
                <a href={details.linkedinLink} target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full bg-slate-100 hover:bg-[#0028b8] flex items-center justify-center text-slate-600 hover:text-white transition-colors">
                  <LinkedInIcon className="w-4 h-4" />
                </a>
              )}
              {details?.facebookLink && (
                <a href={details.facebookLink} target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full bg-slate-100 hover:bg-[#0028b8] flex items-center justify-center text-slate-600 hover:text-white transition-colors">
                  <FacebookIcon className="w-4 h-4" />
                </a>
              )}
              {details?.youtubeLink && (
                <a href={details.youtubeLink} target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full bg-slate-100 hover:bg-[#0028b8] flex items-center justify-center text-slate-600 hover:text-white transition-colors">
                  <YouTubeIcon className="w-4 h-4" />
                </a>
              )}
              {details?.twitterLink && (
                <a href={details.twitterLink} target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full bg-slate-100 hover:bg-[#0028b8] flex items-center justify-center text-slate-600 hover:text-white transition-colors">
                  <TwitterIcon className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* Right Column 1: Properties */}
          <div className="lg:col-span-3">
            <h4 className="font-bold text-sm text-slate-900 uppercase tracking-wider mb-2">Properties</h4>
            <div className="w-8 h-0.5 bg-[#0028b8] rounded-full mb-5" />
            <ul className="space-y-3 text-[15px] font-medium">
              <li><Link href={`/sale/properties-for-sale-in-${citySlug}`} className="hover:text-[#0028b8] transition-colors">Buy Apartments</Link></li>
              <li><Link href={`/sale/properties-for-sale-in-${citySlug}?propertyType=Villa`} className="hover:text-[#0028b8] transition-colors">Luxury Villas</Link></li>
              <li><Link href={`/rent/properties-for-rent-in-${citySlug}?sectorType=Residential`} className="hover:text-[#0028b8] transition-colors">Residential Rent</Link></li>
              <li><Link href={`/rent/properties-for-rent-in-${citySlug}?sectorType=Commercial`} className="hover:text-[#0028b8] transition-colors">Commercial Leases</Link></li>
              <li><Link href="/services" className="hover:text-[#0028b8] transition-colors">Home Services</Link></li>
            </ul>
          </div>

          {/* Right Column 2: Company */}
          <div className="lg:col-span-3">
            <h4 className="font-bold text-sm text-slate-900 uppercase tracking-wider mb-2">Company</h4>
            <div className="w-8 h-0.5 bg-[#0028b8] rounded-full mb-5" />
            <ul className="space-y-3 text-[15px] font-medium">
              <li><Link href="/about" className="hover:text-[#0028b8] transition-colors">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-[#0028b8] transition-colors">Contact Us</Link></li>
              <li><Link href="/blogs" className="hover:text-[#0028b8] transition-colors">Blogs &amp; News</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-[#0028b8] transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms-and-conditions" className="hover:text-[#0028b8] transition-colors">Terms &amp; Conditions</Link></li>
              <li><Link href="/refund-policy" className="hover:text-[#0028b8] transition-colors">Refund Policy</Link></li>
            </ul>
          </div>

        </div>
      </div>

      {/* Bottom bar */}
      <div className="bg-[#0028b8] text-blue-100 py-5">
        <div className="w-full px-4 sm:px-8 lg:px-12 flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px]">
          <p className="font-medium text-white/90">
            © {new Date().getFullYear()} {details?.name || "Estind"}. All rights reserved.
          </p>
          <div className="flex flex-wrap gap-6 font-medium">
            <Link href="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="/terms-and-conditions" className="hover:text-white transition-colors">Terms &amp; Conditions</Link>
            <Link href="/refund-policy" className="hover:text-white transition-colors">Refund Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
