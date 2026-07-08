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
    <footer className="bg-[#020617] text-zinc-400 border-t border-zinc-900 mt-auto">
      {/* Top section with columns */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          
          {/* Col 1: Logo and tagline */}
          <div className="flex flex-col gap-4">
            <Link href="/" className="flex items-center">
              <img src="/logo.png" alt="Estind Logo" className="h-9 w-auto shrink-0" />
            </Link>
            <p className="text-sm leading-relaxed text-zinc-500">
              Your gateway to premium residences, luxury villas, architectural services, and curated designs in {cityName}.
            </p>
            {/* Social Links dynamically rendered from API */}
            <div className="flex items-center gap-3 mt-2">
              {details?.instagramLink && (
                <a href={details.instagramLink} target="_blank" rel="noreferrer" className="w-8 h-8 rounded-full bg-zinc-900 hover:bg-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white transition-colors">
                  <InstagramIcon className="w-4 h-4" />
                </a>
              )}
              {details?.linkedinLink && (
                <a href={details.linkedinLink} target="_blank" rel="noreferrer" className="w-8 h-8 rounded-full bg-zinc-900 hover:bg-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white transition-colors">
                  <LinkedInIcon className="w-4 h-4" />
                </a>
              )}
              {details?.facebookLink && (
                <a href={details.facebookLink} target="_blank" rel="noreferrer" className="w-8 h-8 rounded-full bg-zinc-900 hover:bg-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white transition-colors">
                  <FacebookIcon className="w-4 h-4" />
                </a>
              )}
              {details?.youtubeLink && (
                <a href={details.youtubeLink} target="_blank" rel="noreferrer" className="w-8 h-8 rounded-full bg-zinc-900 hover:bg-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white transition-colors">
                  <YouTubeIcon className="w-4 h-4" />
                </a>
              )}
              {details?.twitterLink && (
                <a href={details.twitterLink} target="_blank" rel="noreferrer" className="w-8 h-8 rounded-full bg-zinc-900 hover:bg-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white transition-colors">
                  <TwitterIcon className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* Col 2: Properties */}
          <div>
            <h4 className="font-bold text-sm text-white uppercase tracking-wider mb-4">Properties</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href={`/sale/properties-for-sale-in-${cityName.toLowerCase()}`} className="hover:text-white transition-colors">Buy Apartments</Link></li>
              <li><Link href={`/sale/properties-for-sale-in-${cityName.toLowerCase()}?propertyType=Villa`} className="hover:text-white transition-colors">Luxury Villas</Link></li>
              <li><Link href={`/rent/properties-for-rent-in-${cityName.toLowerCase()}?sectorType=Residential`} className="hover:text-white transition-colors">Residential Rent</Link></li>
              <li><Link href={`/rent/properties-for-rent-in-${cityName.toLowerCase()}?sectorType=Commercial`} className="hover:text-white transition-colors">Commercial Leases</Link></li>
            </ul>
          </div>

          {/* Col 3: Company */}
          <div>
            <h4 className="font-bold text-sm text-white uppercase tracking-wider mb-4">Company</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
              <li><Link href="/blogs" className="hover:text-white transition-colors">Blogs & News</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms-and-conditions" className="hover:text-white transition-colors">Terms & Conditions</Link></li>
              <li><Link href="/refund-policy" className="hover:text-white transition-colors">Refund Policy</Link></li>
            </ul>
          </div>

          {/* Col 4: Contact info */}
          <div>
            <h4 className="font-bold text-sm text-white uppercase tracking-wider mb-4">Contact Info</h4>
            <ul className="space-y-3 text-sm text-zinc-500">
              <li className="flex items-start gap-2">
                <svg className="w-5 h-5 text-zinc-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span>{details?.address || `Sector 62, ${cityName}, Uttar Pradesh, 201301`}</span>
              </li>
              <li className="flex items-center gap-2">
                <svg className="w-5 h-5 text-zinc-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <a href={`mailto:${details?.email || "info@estind.com"}`} className="hover:text-white transition-colors">
                  {details?.email || "info@estind.com"}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <svg className="w-5 h-5 text-zinc-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.94.725l.548 2.2a1 1 0 01-.321.988l-1.305.98a10.582 10.582 0 004.872 4.872l.98-1.305a1 1 0 01.988-.321l2.2.548a1 1 0 01.725.94V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <a href={`tel:${details?.phone || "+911204567890"}`} className="hover:text-white transition-colors">
                  {details?.phone || "+91 120 4567890"}
                </a>
              </li>
            </ul>
          </div>

        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-zinc-900 bg-zinc-950/60 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p>© {new Date().getFullYear()} {details?.name || "Estind"}. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="/terms-and-conditions" className="hover:text-white transition-colors">Terms & Conditions</Link>
            <Link href="/refund-policy" className="hover:text-white transition-colors">Refund Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
