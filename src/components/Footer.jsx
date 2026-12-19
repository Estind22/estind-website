"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useLocation } from "@/components/LocationContext";
import { useAuth } from "@/components/AuthContext";
import apiClient, { API_ROUTES } from "@/lib/api";
import InstagramIcon from "@mui/icons-material/Instagram";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import FacebookIcon from "@mui/icons-material/Facebook";
import YouTubeIcon from "@mui/icons-material/YouTube";
import TwitterIcon from "@mui/icons-material/Twitter";

export default function Footer() {
  const router = useRouter();
  const pathname = usePathname();
  const { selectedCity } = useLocation();
  const { customer, setShowLoginModal } = useAuth();
  const cityName = selectedCity?.name || "Noida";
  const citySlug = selectedCity?.slug || "noida";
  const [details, setDetails] = useState(null);
  const [legalEnabled, setLegalEnabled] = useState(false);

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

    apiClient
      .get(API_ROUTES.SETTING_BY_KEY("legal_support_enabled"))
      .then((res) => {
        setLegalEnabled(res.data?.data?.value !== false);
      })
      .catch(() => setLegalEnabled(false));
  }, []);

  if (pathname === "/coming-soon") return null;

  return (
    <footer className="w-full pt-8">
      {/* 1. UPPER NARROW DARK DIRECTORY BOX */}
      <div className="relative z-10 mx-auto w-[94%] sm:w-[90%] lg:w-[84%] overflow-hidden">
        <div
          className="rounded-t-2xl sm:rounded-t-3xl bg-gradient-to-b from-[#0a1942] to-[#050f2c] text-white px-6 sm:px-10 lg:px-12 py-9 sm:py-10 shadow-xl shadow-slate-950/15 border-x border-t border-slate-800/70"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Column 1: Buy Popular Searches */}
            <div className="space-y-3.5">
              <h4 className="flex items-center gap-2 text-xs sm:text-[13px] font-extrabold text-amber-300 uppercase tracking-widest pb-2 border-b border-white/10">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-300" />
                <span>Buy Popular Searches</span>
              </h4>
              <ul className="space-y-2 text-sm text-slate-300">
                <li><Link href={`/sale/properties-for-sale-in-${citySlug}`} className="hover:text-white transition-colors">Property in {cityName}</Link></li>
                <li><Link href={`/sale/properties-for-sale-in-${citySlug}?furnishingStatus=Fully-Furnished`} className="hover:text-white transition-colors">Gated Community Flats in {cityName}</Link></li>
                <li><Link href={`/sale/flats-for-sale-in-${citySlug}`} className="hover:text-white transition-colors">Flats for Sale in {cityName}</Link></li>
                <li><Link href={`/sale/properties-for-sale-in-${citySlug}?maxPrice=5000000`} className="hover:text-white transition-colors">Property under 50 Lakhs in {cityName}</Link></li>
                <li><Link href={`/sale/2-bhk-flats-for-sale-in-${citySlug}`} className="hover:text-white transition-colors">2 BHK Flats in {cityName}</Link></li>
              </ul>
            </div>

            {/* Column 2: Buy Property Type */}
            <div className="space-y-3.5">
              <h4 className="flex items-center gap-2 text-xs sm:text-[13px] font-extrabold text-amber-300 uppercase tracking-widest pb-2 border-b border-white/10">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-300" />
                <span>Buy Property Type</span>
              </h4>
              <ul className="space-y-2 text-sm text-slate-300">
                <li><Link href={`/sale/flats-for-sale-in-${citySlug}`} className="hover:text-white transition-colors">Flats in {cityName}</Link></li>
                <li><Link href={`/sale/builder-floor-for-sale-in-${citySlug}`} className="hover:text-white transition-colors">Builder Floor in {cityName}</Link></li>
                <li><Link href={`/sale/plot-for-sale-in-${citySlug}`} className="hover:text-white transition-colors">Plot in {cityName}</Link></li>
                <li><Link href={`/sale/villa-for-sale-in-${citySlug}`} className="hover:text-white transition-colors">Villa in {cityName}</Link></li>
                <li><Link href={`/sale/independent-house-for-sale-in-${citySlug}`} className="hover:text-white transition-colors">Houses in {cityName}</Link></li>
                <li><Link href={`/sale/shop-for-sale-in-${citySlug}`} className="hover:text-white transition-colors">Shop in {cityName}</Link></li>
                <li><Link href={`/sale/office-space-for-sale-in-${citySlug}`} className="hover:text-white transition-colors">Office Space in {cityName}</Link></li>
              </ul>
            </div>

            {/* Column 3: Rent Popular Searches */}
            <div className="space-y-3.5">
              <h4 className="flex items-center gap-2 text-xs sm:text-[13px] font-extrabold text-amber-300 uppercase tracking-widest pb-2 border-b border-white/10">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-300" />
                <span>Rent Popular Searches</span>
              </h4>
              <ul className="space-y-2 text-sm text-slate-300">
                <li><Link href={`/rent/properties-for-rent-in-${citySlug}`} className="hover:text-white transition-colors">Property for Rent in {cityName}</Link></li>
                <li><Link href={`/rent/properties-for-rent-in-${citySlug}?furnishingStatus=Fully-Furnished`} className="hover:text-white transition-colors">Furnished Flats for Rent</Link></li>
                <li><Link href={`/rent/builder-floor-for-rent-in-${citySlug}`} className="hover:text-white transition-colors">Builder Floor for Rent</Link></li>
                <li><Link href={`/rent/flats-for-rent-in-${citySlug}`} className="hover:text-white transition-colors">Flats for Rent in {cityName}</Link></li>
                <li><Link href={`/rent/pg-for-rent-in-${citySlug}`} className="hover:text-white transition-colors">PG in {cityName}</Link></li>
                <li><Link href={`/rent/villa-for-rent-in-${citySlug}`} className="hover:text-white transition-colors">Villa for Rent in {cityName}</Link></li>
              </ul>
            </div>

            {/* Column 4: Rent By BHK & Commercial */}
            <div className="space-y-3.5">
              <h4 className="flex items-center gap-2 text-xs sm:text-[13px] font-extrabold text-amber-300 uppercase tracking-widest pb-2 border-b border-white/10">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-300" />
                <span>Rent By BHK &amp; Commercial</span>
              </h4>
              <ul className="space-y-2 text-sm text-slate-300">
                <li><Link href={`/rent/1-bhk-flats-for-rent-in-${citySlug}`} className="hover:text-white transition-colors">1 RK/1 BHK for Rent</Link></li>
                <li><Link href={`/rent/2-bhk-flats-for-rent-in-${citySlug}`} className="hover:text-white transition-colors">2 BHK Flats for Rent</Link></li>
                <li><Link href={`/rent/3-bhk-flats-for-rent-in-${citySlug}`} className="hover:text-white transition-colors">3 BHK Flats for Rent</Link></li>
                <li><Link href={`/rent/flats-for-rent-in-${citySlug}?bhk=Studio`} className="hover:text-white transition-colors">Studio Apartments for Rent</Link></li>
                <li><Link href={`/rent/office-space-for-rent-in-${citySlug}`} className="hover:text-white transition-colors">Office Space for Rent</Link></li>
                <li><Link href={`/rent/shop-for-rent-in-${citySlug}`} className="hover:text-white transition-colors">Shop for Rent in {cityName}</Link></li>
                <li><Link href={`/rent/coworking-space-for-rent-in-${citySlug}`} className="hover:text-white transition-colors">Coworking Space for Rent</Link></li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* 2. LOWER WIDER COBALT FOOTER BOX (Compact Company Details & Links + Giant Estind Wordmark) */}
      <div className="relative z-20 w-full overflow-hidden bg-gradient-to-br from-[#0e44f5] via-[#0028b8] to-[#00145c] text-white shadow-2xl shadow-blue-950/20">
        <div className="pointer-events-none absolute -top-24 right-0 w-[380px] h-[380px] rounded-full bg-sky-400/15 blur-3xl" />

        {/* Hero Pattern & 3D Skyline SVGs (bottom-touched) */}
        <img
          src="/hero-pattern.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-[0.12]"
        />
        <img
          src="/hero-skyline.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-auto max-h-[340px] object-contain object-bottom opacity-[0.30]"
        />

        <div className="relative z-10 max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16 pt-10 pb-5">
          {/* Compact Upper Row: Logo + Company Details + Basic Links */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-12 sm:pb-14 items-start">
            {/* Brand + Contact Info + Socials */}
            <div className="sm:col-span-2 lg:col-span-4 space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/"
                  className="inline-flex items-center hover:opacity-90 transition"
                >
                  <img src="/logo.png" alt="Estind Logo" className="h-10 sm:h-11 w-auto brightness-0 invert" />
                </Link>
              </div>

              <div className="space-y-1.5 text-sm text-blue-100/90">
                <p className="leading-relaxed">
                  {details?.address || `Sector 62, ${cityName}, Uttar Pradesh, 201301`}
                </p>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-medium">
                  <a
                    href={`mailto:${details?.email || "info@estind.com"}`}
                    className="hover:text-white transition-colors"
                  >
                    {details?.email || "info@estind.com"}
                  </a>
                  <a
                    href={`tel:${details?.phone || "+911204567890"}`}
                    className="hover:text-white transition-colors"
                  >
                    {details?.phone || "+91 120 4567890"}
                  </a>
                </div>
              </div>

              {(details?.instagramLink ||
                details?.linkedinLink ||
                details?.facebookLink ||
                details?.youtubeLink ||
                details?.twitterLink) && (
                  <div className="flex items-center gap-2">
                    {details?.instagramLink && (
                      <a
                        href={details.instagramLink}
                        target="_blank"
                        rel="noreferrer"
                        className="w-7 h-7 rounded-full bg-white/10 hover:bg-white text-white hover:text-[#0028b8] flex items-center justify-center transition"
                      >
                        <InstagramIcon sx={{ fontSize: 15 }} />
                      </a>
                    )}
                    {details?.linkedinLink && (
                      <a
                        href={details.linkedinLink}
                        target="_blank"
                        rel="noreferrer"
                        className="w-7 h-7 rounded-full bg-white/10 hover:bg-white text-white hover:text-[#0028b8] flex items-center justify-center transition"
                      >
                        <LinkedInIcon sx={{ fontSize: 15 }} />
                      </a>
                    )}
                    {details?.facebookLink && (
                      <a
                        href={details.facebookLink}
                        target="_blank"
                        rel="noreferrer"
                        className="w-7 h-7 rounded-full bg-white/10 hover:bg-white text-white hover:text-[#0028b8] flex items-center justify-center transition"
                      >
                        <FacebookIcon sx={{ fontSize: 15 }} />
                      </a>
                    )}
                    {details?.youtubeLink && (
                      <a
                        href={details.youtubeLink}
                        target="_blank"
                        rel="noreferrer"
                        className="w-7 h-7 rounded-full bg-white/10 hover:bg-white text-white hover:text-[#0028b8] flex items-center justify-center transition"
                      >
                        <YouTubeIcon sx={{ fontSize: 15 }} />
                      </a>
                    )}
                    {details?.twitterLink && (
                      <a
                        href={details.twitterLink}
                        target="_blank"
                        rel="noreferrer"
                        className="w-7 h-7 rounded-full bg-white/10 hover:bg-white text-white hover:text-[#0028b8] flex items-center justify-center transition"
                      >
                        <TwitterIcon sx={{ fontSize: 15 }} />
                      </a>
                    )}
                  </div>
                )}

              {/* Copyright & Credits under logo */}
              <div className="mt-4 pt-3 space-y-1 text-xs font-medium text-blue-100/85">
                <p>© {new Date().getFullYear()} {details?.name || "Estind"}. All rights reserved.</p>
                <p>
                  Powered by <span className="font-bold text-white">EcoVillage Management LLP</span>
                </p>
                <p className="text-blue-100/75">
                  Designed and developed by{" "}
                  <a
                    href="https://www.browndevs.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-white hover:text-amber-300 underline-offset-2 transition-colors"
                  >
                    Brown Devs
                  </a>
                </p>
              </div>
            </div>

            {/* Properties Quick Links */}
            <div className="lg:col-span-2">
              <h4 className="flex items-center gap-2 text-[13px] font-extrabold uppercase tracking-wider text-white mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-300" />
                <span>Explore</span>
              </h4>
              <ul className="space-y-2 text-sm font-medium text-blue-100/90">
                <li><Link href={`/sale/properties-for-sale-in-${citySlug}`} className="hover:text-white transition-colors">Buy Properties</Link></li>
                <li><Link href={`/rent/properties-for-rent-in-${citySlug}`} className="hover:text-white transition-colors">Rent Properties</Link></li>
                <li><Link href="/services" className="hover:text-white transition-colors">Home Services</Link></li>
                {legalEnabled && (
                  <li><Link href="/legal-support" className="hover:text-white transition-colors">Legal Support</Link></li>
                )}
              </ul>
            </div>

            {/* Company Quick Links */}
            <div className="lg:col-span-2">
              <h4 className="flex items-center gap-2 text-[13px] font-extrabold uppercase tracking-wider text-white mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-300" />
                <span>Company</span>
              </h4>
              <ul className="space-y-2 text-sm font-medium text-blue-100/90">
                <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
                <li><Link href="/blogs" className="hover:text-white transition-colors">Blogs &amp; News</Link></li>
                <li><Link href="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
                <li><Link href="/profile" className="hover:text-white transition-colors">My Profile</Link></li>
              </ul>
            </div>

            {/* Policy Pages */}
            <div className="lg:col-span-2">
              <h4 className="flex items-center gap-2 text-[13px] font-extrabold uppercase tracking-wider text-white mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-300" />
                <span>Policies</span>
              </h4>
              <ul className="space-y-2 text-sm font-medium text-blue-100/90">
                <li><Link href="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                <li><Link href="/terms-and-conditions" className="hover:text-white transition-colors">Terms &amp; Conditions</Link></li>
                <li><Link href="/refund-policy" className="hover:text-white transition-colors">Refund Policy</Link></li>
              </ul>
            </div>

            {/* App Badges */}
            <div className="lg:col-span-2 flex flex-col gap-2 shrink-0">
              <span className="text-xs font-extrabold uppercase tracking-wider text-blue-100/85 mb-0.5">
                Mobile App
              </span>
              <a
                href="#"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 backdrop-blur-xs transition"
              >
                <svg className="w-4 h-4 text-white shrink-0" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.32c.67-.81 1.12-1.94 1-3.07-.96.04-2.12.64-2.81 1.45-.61.71-1.15 1.86-1.01 2.96 1.07.08 2.15-.53 2.82-1.34z" />
                </svg>
                <div className="text-left leading-tight">
                  <span className="block text-[9px] text-blue-100/80">Download on the</span>
                  <span className="block text-xs font-bold text-white">App Store</span>
                </div>
              </a>

              <a
                href="#"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 backdrop-blur-xs transition"
              >
                <svg className="w-4 h-4 text-white shrink-0" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M3.61 1.814L13.793 12 3.61 22.186a1.75 1.75 0 0 1-.486-1.22V3.034c0-.469.181-.905.486-1.22zm11.244 11.244l2.927 2.927-10.97 6.269 8.043-9.196zm4.036-2.306l2.313 1.322c.83.474.83 1.378 0 1.852l-2.313 1.322-3.255-3.248 3.255-1.248zM6.811 1.746l10.97 6.269-2.927 2.927-8.043-9.196z" />
                </svg>
                <div className="text-left leading-tight">
                  <span className="block text-[9px] text-blue-100/80">Get it on</span>
                  <span className="block text-xs font-bold text-white">Google Play</span>
                </div>
              </a>
            </div>
          </div>

          {/* Giant Centered Display Wordmark */}
          <div className="w-full pt-4 select-none overflow-hidden flex justify-center">
            <div className="text-[22vw] sm:text-[18vw] lg:text-[200px] xl:text-[235px] font-black leading-[0.82] tracking-[-0.08em] text-white text-center">
              ESTIND
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
