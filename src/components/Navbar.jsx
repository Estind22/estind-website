"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useLocation } from "@/components/LocationContext";
import { useAuth } from "@/components/AuthContext";
import { useCart } from "@/components/CartContext";
import apiClient, { API_ROUTES } from "@/lib/api";
import { Badge, Avatar, Menu, MenuItem, IconButton, Dialog, Drawer } from "@mui/material";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import Person from "@mui/icons-material/Person";
import LogoutIcon from "@mui/icons-material/Logout";
import CloseIcon from "@mui/icons-material/Close";

import { useRouter, usePathname } from "next/navigation";

const TICKER_ITEMS = [
  "VERIFIED PROPERTIES IN NOIDA & NCR",
  "ZERO BROKERAGE DIRECT DEALS",
  "BOOK TRUSTED HOME & REPAIR SERVICES",
  "INSTANT PROPERTY SITE VISITS",
  "100% VERIFIED OWNERS & PROJECTS",
];

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { selectedCity, setShowModal, loading } = useLocation();
  const { customer, setShowLoginModal, logout } = useAuth();
  const { cartItems, setCartOpen } = useCart();
  const [anchorEl, setAnchorEl] = useState(null);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [mobileBuyOpen, setMobileBuyOpen] = useState(false);
  const [mobileRentOpen, setMobileRentOpen] = useState(false);
  const [legalSupportEnabled, setLegalSupportEnabled] = useState(false);

  useEffect(() => {
    let mounted = true;
    apiClient
      .get(API_ROUTES.SETTING_BY_KEY("legal_support_enabled"))
      .then((res) => {
        if (mounted) {
          setLegalSupportEnabled(res.data?.data?.value !== false);
        }
      })
      .catch(() => {
        if (mounted) setLegalSupportEnabled(false);
      });
    return () => {
      mounted = false;
    };
  }, [pathname]);

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const servicesCount = cartItems.filter((i) => i.type === "service").length;
  const citySlug = selectedCity?.slug || "noida";
  const cityName = selectedCity?.name || "Noida";

  if (pathname === "/coming-soon") return null;

  return (
    <>
      {/* Top Moving Announcement Bar (Home page only) */}
      {pathname === "/" && (
        <div className="w-full bg-[#0028b8] text-white overflow-hidden py-2 border-b border-blue-900/20">
          <div className="animate-marquee flex items-center whitespace-nowrap text-[11px] font-bold tracking-widest uppercase">
            {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
              <span key={idx} className="inline-flex items-center mx-6">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-300 mr-3 shrink-0" />
                {item}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Full-Width Light Theme Navbar */}
      <nav className="bg-white/95 backdrop-blur-md text-slate-900 sticky top-0 z-50 w-full">
        <div className="w-full px-4 sm:px-8 lg:px-12">
          <div className="flex items-center justify-between h-20 sm:h-22">

            {/* Left Side: Logo, Geolocation & Links */}
            <div className="flex items-center gap-6 lg:gap-8">
              <Link href="/" className="flex items-center hover:opacity-90 transition-opacity shrink-0">
                <img src="/logo.png" alt="Estind Logo" className="h-9 sm:h-9 w-auto shrink-0" />
              </Link>

              {/* Vertical Divider */}
              <span className="hidden md:block w-[1px] h-7 bg-slate-200" />

              {/* Location selector trigger button */}
              <button
                onClick={() => setShowModal(true)}
                className="hidden md:flex items-center gap-1.5 text-slate-700 hover:text-[#0028b8] font-semibold text-[15px] transition duration-150 cursor-pointer focus:outline-none"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 text-[#0028b8]">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
                </svg>
                <span>{loading ? "Locating..." : (selectedCity?.name || "Select City")}</span>
              </button>

              {/* Vertical Divider */}
              <span className="hidden lg:block w-[1px] h-7 bg-slate-200" />

              {/* Navigation links */}
              <div className="hidden lg:flex items-center gap-8 text-[15px] font-semibold text-slate-700">
                {/* Buy Dropdown Link (Megamenu) */}
                <div className="relative group py-2">
                  <button className="flex items-center gap-1 hover:text-[#0028b8] transition-colors cursor-pointer focus:outline-none">
                    Buy
                    <svg className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0028b8] transition-transform group-hover:rotate-180" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                    </svg>
                  </button>

                  {/* Buy Megamenu container */}
                  <div className="absolute left-0 mt-2 w-[600px] rounded-2xl bg-white border border-slate-200 shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 p-6 grid grid-cols-3 gap-6 z-50">
                    {/* Column 1: Popular Searches */}
                    <div className="space-y-3">
                      <h4 className="text-[10px] font-bold text-[#0028b8] uppercase tracking-widest border-b border-slate-100 pb-1.5">Popular Searches</h4>
                      <div className="flex flex-col gap-2 text-[12px] font-medium">
                        <Link href={`/sale/properties-for-sale-in-${citySlug}`} className="text-slate-600 hover:text-[#0028b8] transition">Property in {cityName}</Link>
                        <Link href={`/sale/properties-for-sale-in-${citySlug}?furnishingStatus=Fully-Furnished`} className="text-slate-600 hover:text-[#0028b8] transition">Gated Flats in {cityName}</Link>
                        <Link href={`/sale/flats-for-sale-in-${citySlug}`} className="text-slate-600 hover:text-[#0028b8] transition">Flats for Sale in {cityName}</Link>
                        <Link href={`/sale/properties-for-sale-in-${citySlug}?maxPrice=5000000`} className="text-slate-600 hover:text-[#0028b8] transition">Buy under 50 Lakhs</Link>
                        <Link href={`/sale/2-bhk-flats-for-sale-in-${citySlug}`} className="text-slate-600 hover:text-[#0028b8] transition">2 BHK Flats in {cityName}</Link>
                      </div>
                    </div>

                    {/* Column 2: Property Type */}
                    <div className="space-y-3">
                      <h4 className="text-[10px] font-bold text-[#0028b8] uppercase tracking-widest border-b border-slate-100 pb-1.5">Property Type</h4>
                      <div className="flex flex-col gap-2 text-[12px] font-medium">
                        <Link href={`/sale/flats-for-sale-in-${citySlug}`} className="text-slate-600 hover:text-[#0028b8] transition">Flats in {cityName}</Link>
                        <Link href={`/sale/builder-floor-for-sale-in-${citySlug}`} className="text-slate-600 hover:text-[#0028b8] transition">Builder Floors</Link>
                        <Link href={`/sale/plot-for-sale-in-${citySlug}`} className="text-slate-600 hover:text-[#0028b8] transition">Plots / Lands</Link>
                        <Link href={`/sale/villa-for-sale-in-${citySlug}`} className="text-slate-600 hover:text-[#0028b8] transition">Villas in {cityName}</Link>
                        <Link href={`/sale/independent-house-for-sale-in-${citySlug}`} className="text-slate-600 hover:text-[#0028b8] transition">Houses in {cityName}</Link>
                        <Link href={`/sale/shop-for-sale-in-${citySlug}`} className="text-slate-600 hover:text-[#0028b8] transition">Commercial Shops</Link>
                        <Link href={`/sale/office-space-for-sale-in-${citySlug}`} className="text-slate-600 hover:text-[#0028b8] transition">Office Spaces</Link>
                      </div>
                    </div>

                    {/* Column 3: By BHK */}
                    <div className="space-y-3">
                      <h4 className="text-[10px] font-bold text-[#0028b8] uppercase tracking-widest border-b border-slate-100 pb-1.5">By BHK</h4>
                      <div className="flex flex-col gap-2 text-[12px] font-medium">
                        <Link href={`/sale/1-bhk-flats-for-sale-in-${citySlug}`} className="text-slate-600 hover:text-[#0028b8] transition">1 BHK Flats for Sale</Link>
                        <Link href={`/sale/2-bhk-flats-for-sale-in-${citySlug}`} className="text-slate-600 hover:text-[#0028b8] transition">2 BHK Flats for Sale</Link>
                        <Link href={`/sale/3-bhk-flats-for-sale-in-${citySlug}`} className="text-slate-600 hover:text-[#0028b8] transition">3 BHK Flats for Sale</Link>
                        <Link href={`/sale/4-bhk-flats-for-sale-in-${citySlug}`} className="text-slate-600 hover:text-[#0028b8] transition">4 BHK Flats for Sale</Link>
                        <Link href={`/sale/5-bhk-flats-for-sale-in-${citySlug}`} className="text-slate-600 hover:text-[#0028b8] transition">5 BHK Flats for Sale</Link>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Rent Dropdown Link (Megamenu) */}
                <div className="relative group py-2">
                  <button className="flex items-center gap-1 hover:text-[#0028b8] transition-colors cursor-pointer focus:outline-none">
                    Rent
                    <svg className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0028b8] transition-transform group-hover:rotate-180" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                    </svg>
                  </button>

                  {/* Rent Megamenu container */}
                  <div className="absolute left-[-120px] mt-2 w-[650px] rounded-2xl bg-white border border-slate-200 shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 p-6 grid grid-cols-3 gap-6 z-50">
                    {/* Column 1: Popular Searches */}
                    <div className="space-y-3">
                      <h4 className="text-[10px] font-bold text-[#0028b8] uppercase tracking-widest border-b border-slate-100 pb-1.5">Popular Searches</h4>
                      <div className="flex flex-col gap-2 text-[12px] font-medium">
                        <Link href={`/rent/properties-for-rent-in-${citySlug}`} className="text-slate-600 hover:text-[#0028b8] transition">Rentals in {cityName}</Link>
                        <Link href={`/rent/properties-for-rent-in-${citySlug}?furnishingStatus=Fully-Furnished`} className="text-slate-600 hover:text-[#0028b8] transition">Furnished Flats for Rent</Link>
                        <Link href={`/rent/flats-for-rent-in-${citySlug}`} className="text-slate-600 hover:text-[#0028b8] transition">Flats for Rent in {cityName}</Link>
                        <Link href={`/rent/2-bhk-flats-for-rent-in-${citySlug}`} className="text-slate-600 hover:text-[#0028b8] transition">2 BHK Flats for Rent</Link>
                      </div>
                    </div>

                    {/* Column 2: Property Type */}
                    <div className="space-y-3">
                      <h4 className="text-[10px] font-bold text-[#0028b8] uppercase tracking-widest border-b border-slate-100 pb-1.5">Property Type</h4>
                      <div className="flex flex-col gap-2 text-[12px] font-medium">
                        <Link href={`/rent/builder-floor-for-rent-in-${citySlug}`} className="text-slate-600 hover:text-[#0028b8] transition">Builder Floor for Rent</Link>
                        <Link href={`/rent/flats-for-rent-in-${citySlug}`} className="text-slate-600 hover:text-[#0028b8] transition">Flats for Rent</Link>
                        <Link href={`/rent/pg-for-rent-in-${citySlug}`} className="text-slate-600 hover:text-[#0028b8] transition">PG in {cityName}</Link>
                        <Link href={`/rent/independent-house-for-rent-in-${citySlug}`} className="text-slate-600 hover:text-[#0028b8] transition">Houses for Rent</Link>
                        <Link href={`/rent/villa-for-rent-in-${citySlug}`} className="text-slate-600 hover:text-[#0028b8] transition">Villa for Rent</Link>
                        <Link href={`/rent/office-space-for-rent-in-${citySlug}`} className="text-slate-600 hover:text-[#0028b8] transition">Office Space for Rent</Link>
                        <Link href={`/rent/shop-for-rent-in-${citySlug}`} className="text-slate-600 hover:text-[#0028b8] transition">Shop for Rent</Link>
                      </div>
                    </div>

                    {/* Column 3: By BHK */}
                    <div className="space-y-3">
                      <h4 className="text-[10px] font-bold text-[#0028b8] uppercase tracking-widest border-b border-slate-100 pb-1.5">By BHK</h4>
                      <div className="flex flex-col gap-2 text-[12px] font-medium">
                        <Link href={`/rent/1-bhk-flats-for-rent-in-${citySlug}`} className="text-slate-600 hover:text-[#0028b8] transition">1 RK/1 BHK for Rent</Link>
                        <Link href={`/rent/2-bhk-flats-for-rent-in-${citySlug}`} className="text-slate-600 hover:text-[#0028b8] transition">2 BHK Flats for Rent</Link>
                        <Link href={`/rent/3-bhk-flats-for-rent-in-${citySlug}`} className="text-slate-600 hover:text-[#0028b8] transition">3 BHK Flats for Rent</Link>
                        <Link href={`/rent/4-bhk-flats-for-rent-in-${citySlug}`} className="text-slate-600 hover:text-[#0028b8] transition">4 BHK Flats for Rent</Link>
                        <Link href={`/rent/5-bhk-flats-for-rent-in-${citySlug}`} className="text-slate-600 hover:text-[#0028b8] transition">5 BHK Flats for Rent</Link>
                        <Link href={`/rent/flats-for-rent-in-${citySlug}?bhk=Studio`} className="text-slate-600 hover:text-[#0028b8] transition">Studio Apartments</Link>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Services Navigation Link */}
                <Link href="/services" className="hover:text-[#0028b8] transition-colors">
                  Services
                </Link>

                {legalSupportEnabled && (
                  <Link href="/legal-support" className="hover:text-[#0028b8] transition-colors">
                    Legal Support
                  </Link>
                )}

                <Link href="/blogs" className="hover:text-[#0028b8] transition-colors">
                  Blogs
                </Link>
              </div>
            </div>

            {/* Right Side: Post Property, Contact, Cart & Profile */}
            <div className="hidden lg:flex items-center gap-4">
              {/* <Link
                href="/contact"
                className="px-4.5 py-2.5 rounded-full bg-white hover:bg-slate-50 text-[15px] font-semibold border border-slate-200 text-slate-700 hover:text-[#0028b8] transition-all shadow-xs"
              >
                Contact
              </Link> */}

              <button
                onClick={() => {
                  if (customer) {
                    router.push("/post-property");
                  } else {
                    setShowLoginModal(true);
                  }
                }}
                className="px-5 py-2.5 rounded-full bg-[#0028b8] hover:bg-[#001f8f] text-[15px] font-semibold text-white transition-all shadow-sm shadow-blue-900/15 cursor-pointer"
              >
                Post Property
              </button>

              {/* Cart Icon Toggler Badge */}
              <IconButton onClick={() => setCartOpen(true)} sx={{ color: "#334155", "&:hover": { color: "#0028b8" } }}>
                <Badge
                  badgeContent={servicesCount}
                  color="primary"
                  sx={{
                    "& .MuiBadge-badge": { fontSize: 10, height: 16, minWidth: 16, fontWeight: 700, bgcolor: "#0028b8" }
                  }}
                >
                  <ShoppingBagIcon />
                </Badge>
              </IconButton>

              {customer ? (
                <div className="flex items-center">
                  <IconButton onClick={handleMenuOpen} sx={{ p: 0 }}>
                    <Avatar sx={{ bgcolor: "#0028b8", color: "white", fontWeight: 800, fontSize: 14, width: 36, height: 36 }}>
                      {customer.name?.[0]?.toUpperCase()}
                    </Avatar>
                  </IconButton>
                  <Menu
                    anchorEl={anchorEl}
                    open={Boolean(anchorEl)}
                    onClose={handleMenuClose}
                    slotProps={{
                      paper: {
                        sx: {
                          bgcolor: "#ffffff",
                          color: "#0f172a",
                          border: "1px solid #e2e8f0",
                          borderRadius: "16px",
                          mt: 1.5,
                          minWidth: 180,
                          p: 1,
                          boxShadow: "0 10px 25px -5px rgb(0 0 0 / 0.1)"
                        }
                      }
                    }}
                  >
                    <div className="px-4 py-2 text-xs font-bold text-slate-500 border-b border-slate-100 mb-1 truncate">
                      {customer.name}
                    </div>
                    <MenuItem
                      onClick={() => { handleMenuClose(); router.push("/profile"); }}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs sm:text-sm text-slate-700 hover:text-[#0028b8] hover:bg-blue-50/60 rounded-xl cursor-pointer transition-colors"
                    >
                      <Person className="w-4 h-4 text-slate-500" />
                      <span>My Profile</span>
                    </MenuItem>
                    <MenuItem
                      onClick={() => { handleMenuClose(); setLogoutDialogOpen(true); }}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs sm:text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-xl cursor-pointer transition-colors"
                    >
                      <LogoutIcon className="w-4 h-4 text-red-500" />
                      <span>Logout</span>
                    </MenuItem>
                  </Menu>
                </div>
              ) : (
                <button
                  onClick={() => setShowLoginModal(true)}
                  className="text-[15px] font-semibold text-slate-700 hover:text-[#0028b8] transition-colors cursor-pointer px-2"
                >
                  Login
                </button>
              )}
            </div>

            {/* Hamburger Mobile Menu Button */}
            <div className="flex lg:hidden items-center gap-3">
              {/* Mobile Cart Toggler */}
              <IconButton onClick={() => setCartOpen(true)} sx={{ color: "#334155" }}>
                <Badge badgeContent={servicesCount} color="primary" sx={{ "& .MuiBadge-badge": { bgcolor: "#0028b8" } }}>
                  <ShoppingBagIcon />
                </Badge>
              </IconButton>

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-lg hover:bg-slate-100 text-slate-700 hover:text-[#0028b8] transition-colors focus:outline-none"
              >
                {mobileMenuOpen ? (
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7" />
                  </svg>
                )}
              </button>
            </div>

          </div>
        </div>

        {/* Mobile Slide-In MUI Drawer Menu */}
        <Drawer
          anchor="left"
          open={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          slotProps={{
            paper: {
              sx: {
                width: "86vw",
                maxWidth: "360px",
                bgcolor: "#ffffff",
                display: "flex",
                flexDirection: "column",
                borderTopRightRadius: 20,
                borderBottomRightRadius: 20,
              }
            }
          }}
        >
          {/* Drawer Header */}
          <div className="px-5 py-4 border-b border-slate-200/80 flex items-center justify-between bg-white">
            <Link href="/" onClick={() => setMobileMenuOpen(false)} className="flex items-center">
              <img src="/logo.png" alt="Estind Logo" className="h-10 w-auto" />
            </Link>
            <IconButton
              size="small"
              onClick={() => setMobileMenuOpen(false)}
              sx={{ color: "#475569", bgcolor: "#f1f5f9", "&:hover": { bgcolor: "#eff6ff", color: "#0028b8" } }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </div>

          {/* Drawer Body */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
            {/* Location Selector Card */}
            <button
              onClick={() => { setShowModal(true); setMobileMenuOpen(false); }}
              className="flex items-center justify-between px-3.5 py-3 rounded-xl bg-[#f8fafc] border border-slate-200/80 hover:border-blue-200 text-slate-800 transition cursor-pointer w-full focus:outline-none"
            >
              <span className="flex items-center gap-2 text-sm font-bold">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 text-[#0028b8]">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
                </svg>
                <span>{loading ? "Locating..." : (selectedCity?.name || "Select City")}</span>
              </span>
              <span className="text-[11px] font-bold text-[#0028b8]">Change</span>
            </button>

            <MobileDivider />

            {/* Collapsible Buy Properties */}
            <div className="space-y-1">
              <button
                onClick={() => setMobileBuyOpen(!mobileBuyOpen)}
                className="flex items-center justify-between w-full px-3 py-2.5 text-sm font-bold text-slate-800 hover:text-[#0028b8] rounded-xl hover:bg-blue-50/40 focus:outline-none cursor-pointer"
              >
                <span>Buy Properties</span>
                <svg className={`w-4 h-4 text-slate-400 transition-transform ${mobileBuyOpen ? "rotate-180 text-[#0028b8]" : ""}`} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </button>
              {mobileBuyOpen && (
                <div className="pl-3.5 space-y-4 border-l-2 border-blue-100 ml-3.5 mt-1.5 py-1">
                  <div>
                    <p className="px-3 text-[10px] font-bold text-[#0028b8] uppercase tracking-widest mb-1">Popular Searches</p>
                    <div className="space-y-0.5">
                      <Link href={`/sale/properties-for-sale-in-${citySlug}`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0028b8]">Property in {cityName}</Link>
                      <Link href={`/sale/properties-for-sale-in-${citySlug}?furnishingStatus=Fully-Furnished`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0028b8]">Gated Flats in {cityName}</Link>
                      <Link href={`/sale/flats-for-sale-in-${citySlug}`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0028b8]">Flats in {cityName}</Link>
                      <Link href={`/sale/properties-for-sale-in-${citySlug}?maxPrice=5000000`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0028b8]">Buy under 50 Lakhs</Link>
                      <Link href={`/sale/2-bhk-flats-for-sale-in-${citySlug}`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0028b8]">2 BHK Flats</Link>
                    </div>
                  </div>

                  <div>
                    <p className="px-3 text-[10px] font-bold text-[#0028b8] uppercase tracking-widest mb-1">Property Type</p>
                    <div className="space-y-0.5">
                      <Link href={`/sale/flats-for-sale-in-${citySlug}`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0028b8]">Flats in {cityName}</Link>
                      <Link href={`/sale/builder-floor-for-sale-in-${citySlug}`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0028b8]">Builder Floors</Link>
                      <Link href={`/sale/plot-for-sale-in-${citySlug}`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0028b8]">Plots / Lands</Link>
                      <Link href={`/sale/villa-for-sale-in-${citySlug}`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0028b8]">Villas in {cityName}</Link>
                      <Link href={`/sale/independent-house-for-sale-in-${citySlug}`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0028b8]">Houses in {cityName}</Link>
                      <Link href={`/sale/shop-for-sale-in-${citySlug}`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0028b8]">Commercial Shops</Link>
                      <Link href={`/sale/office-space-for-sale-in-${citySlug}`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0028b8]">Office Spaces</Link>
                    </div>
                  </div>

                  <div>
                    <p className="px-3 text-[10px] font-bold text-[#0028b8] uppercase tracking-widest mb-1">By BHK</p>
                    <div className="space-y-0.5">
                      <Link href={`/sale/1-bhk-flats-for-sale-in-${citySlug}`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0028b8]">1 BHK Flats for Sale</Link>
                      <Link href={`/sale/2-bhk-flats-for-sale-in-${citySlug}`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0028b8]">2 BHK Flats for Sale</Link>
                      <Link href={`/sale/3-bhk-flats-for-sale-in-${citySlug}`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0028b8]">3 BHK Flats for Sale</Link>
                      <Link href={`/sale/4-bhk-flats-for-sale-in-${citySlug}`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0028b8]">4 BHK Flats for Sale</Link>
                      <Link href={`/sale/5-bhk-flats-for-sale-in-${citySlug}`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0028b8]">5 BHK Flats for Sale</Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Collapsible Rent Properties */}
            <div className="space-y-1">
              <button
                onClick={() => setMobileRentOpen(!mobileRentOpen)}
                className="flex items-center justify-between w-full px-3 py-2.5 text-sm font-bold text-slate-800 hover:text-[#0028b8] rounded-xl hover:bg-blue-50/40 focus:outline-none cursor-pointer"
              >
                <span>Rent Properties</span>
                <svg className={`w-4 h-4 text-slate-400 transition-transform ${mobileRentOpen ? "rotate-180 text-[#0028b8]" : ""}`} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </button>
              {mobileRentOpen && (
                <div className="pl-3.5 space-y-4 border-l-2 border-blue-100 ml-3.5 mt-1.5 py-1">
                  <div>
                    <p className="px-3 text-[10px] font-bold text-[#0028b8] uppercase tracking-widest mb-1">Popular Searches</p>
                    <div className="space-y-0.5">
                      <Link href={`/rent/properties-for-rent-in-${citySlug}`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0028b8]">Rentals in {cityName}</Link>
                      <Link href={`/rent/properties-for-rent-in-${citySlug}?furnishingStatus=Fully-Furnished`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0028b8]">Furnished Flats for Rent</Link>
                      <Link href={`/rent/flats-for-rent-in-${citySlug}`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0028b8]">Flats for Rent in {cityName}</Link>
                      <Link href={`/rent/2-bhk-flats-for-rent-in-${citySlug}`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0028b8]">2 BHK Flats for Rent</Link>
                    </div>
                  </div>

                  <div>
                    <p className="px-3 text-[10px] font-bold text-[#0028b8] uppercase tracking-widest mb-1">Property Type</p>
                    <div className="space-y-0.5">
                      <Link href={`/rent/builder-floor-for-rent-in-${citySlug}`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0028b8]">Builder Floor for Rent</Link>
                      <Link href={`/rent/flats-for-rent-in-${citySlug}`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0028b8]">Flats for Rent</Link>
                      <Link href={`/rent/pg-for-rent-in-${citySlug}`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0028b8]">PG in {cityName}</Link>
                      <Link href={`/rent/independent-house-for-rent-in-${citySlug}`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0028b8]">Houses for Rent</Link>
                      <Link href={`/rent/villa-for-rent-in-${citySlug}`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0028b8]">Villa for Rent</Link>
                      <Link href={`/rent/office-space-for-rent-in-${citySlug}`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0028b8]">Office Space for Rent</Link>
                      <Link href={`/rent/shop-for-rent-in-${citySlug}`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0028b8]">Shop for Rent</Link>
                    </div>
                  </div>

                  <div>
                    <p className="px-3 text-[10px] font-bold text-[#0028b8] uppercase tracking-widest mb-1">By BHK</p>
                    <div className="space-y-0.5">
                      <Link href={`/rent/1-bhk-flats-for-rent-in-${citySlug}`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0028b8]">1 RK/1 BHK for Rent</Link>
                      <Link href={`/rent/2-bhk-flats-for-rent-in-${citySlug}`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0028b8]">2 BHK Flats for Rent</Link>
                      <Link href={`/rent/3-bhk-flats-for-rent-in-${citySlug}`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0028b8]">3 BHK Flats for Rent</Link>
                      <Link href={`/rent/4-bhk-flats-for-rent-in-${citySlug}`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0028b8]">4 BHK Flats for Rent</Link>
                      <Link href={`/rent/5-bhk-flats-for-rent-in-${citySlug}`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0028b8]">5 BHK Flats for Rent</Link>
                      <Link href={`/rent/flats-for-rent-in-${citySlug}?bhk=Studio`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#0028b8]">Studio Apartments</Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/services"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 text-sm font-bold rounded-xl hover:bg-blue-50/40 hover:text-[#0028b8] text-slate-800"
            >
              Services
            </Link>

            {legalSupportEnabled && (
              <Link
                href="/legal-support"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2.5 text-sm font-bold rounded-xl hover:bg-blue-50/40 hover:text-[#0028b8] text-slate-800"
              >
                Legal Support
              </Link>
            )}

            <Link
              href="/blogs"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 text-sm font-bold rounded-xl hover:bg-blue-50/40 hover:text-[#0028b8] text-slate-800"
            >
              Blogs
            </Link>

            {customer && (
              <Link
                href="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2.5 text-sm font-bold rounded-xl hover:bg-blue-50/40 hover:text-[#0028b8] text-slate-800"
              >
                My Profile
              </Link>
            )}
          </div>

          {/* Drawer Sticky Footer Actions */}
          <div className="p-4 border-t border-slate-200/80 bg-[#f8fafc] space-y-2.5">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                if (customer) {
                  router.push("/post-property");
                } else {
                  setShowLoginModal(true);
                }
              }}
              className="w-full text-center px-4 py-3 rounded-xl bg-[#0028b8] hover:bg-[#001f8f] text-sm font-bold text-white focus:outline-none cursor-pointer shadow-xs"
            >
              Post Property
            </button>

            <Link
              href="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="block w-full text-center px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-bold hover:border-[#0028b8] hover:text-[#0028b8] text-slate-700"
            >
              Contact
            </Link>

            {customer ? (
              <div className="px-3.5 py-2.5 flex items-center justify-between bg-white border border-slate-200 rounded-xl">
                <span className="text-xs font-bold text-slate-800 truncate">Hi, {customer.name}</span>
                <button
                  onClick={() => { setLogoutDialogOpen(true); setMobileMenuOpen(false); }}
                  className="text-xs font-bold text-red-600 hover:text-red-700 cursor-pointer shrink-0 ml-2"
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                onClick={() => { setShowLoginModal(true); setMobileMenuOpen(false); }}
                className="w-full text-center px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-bold hover:border-[#0028b8] text-slate-700 hover:text-[#0028b8] focus:outline-none cursor-pointer"
              >
                Login
              </button>
            )}
          </div>
        </Drawer>

        {/* Minimalist Logout Confirmation Dialog */}
        <Dialog
          open={logoutDialogOpen}
          onClose={() => setLogoutDialogOpen(false)}
          slotProps={{
            paper: {
              className: "bg-white border border-slate-200 rounded-2xl shadow-xl max-w-[360px] w-full",
              style: { backgroundColor: "#ffffff" }
            }
          }}
        >
          <div className="p-6 space-y-5 text-center sm:text-left">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center border border-amber-200 shrink-0">
                <LogoutIcon className="w-5 h-5 text-amber-600" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                  Log Out of Estind
                </h3>
                <p className="text-xs text-slate-500 font-medium leading-relaxed">
                  Are you sure you want to end your active session? You will need to request a new verification OTP code to access your profile settings.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                onClick={() => setLogoutDialogOpen(false)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 border border-slate-200 hover:bg-slate-50 rounded-xl transition duration-150 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setLogoutDialogOpen(false);
                  logout();
                }}
                className="px-4 py-2 text-xs font-bold text-white bg-[#0028b8] hover:bg-[#001f8f] rounded-xl transition duration-150 cursor-pointer"
              >
                Log Out
              </button>
            </div>
          </div>
        </Dialog>
      </nav>
    </>
  );
}

function MobileDivider() {
  return <div className="h-[1px] bg-slate-100 my-1 mx-3" />;
}
