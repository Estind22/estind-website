"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useLocation } from "@/components/LocationContext";
import { useAuth } from "@/components/AuthContext";
import { useCart } from "@/components/CartContext";
import { Badge, Avatar, Menu, MenuItem, Divider, IconButton, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, Button } from "@mui/material";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import Person from "@mui/icons-material/Person";
import LogoutIcon from "@mui/icons-material/Logout";

import { useRouter } from "next/navigation";

export default function Navbar() {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { selectedCity, setShowModal, loading } = useLocation();
  const { customer, setShowLoginModal, logout } = useAuth();
  const { cartItems, setCartOpen } = useCart();
  const [anchorEl, setAnchorEl] = useState(null);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [mobileBuyOpen, setMobileBuyOpen] = useState(false);
  const [mobileRentOpen, setMobileRentOpen] = useState(false);

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const servicesCount = cartItems.filter((i) => i.type === "service").length;

  return (
    <nav className="bg-[#030712] text-white border-b border-zinc-900 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">

          {/* Left Side: Logo & Geolocation */}
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center hover:opacity-90 transition-opacity">
              <img src="/logo.png" alt="Estind Logo" className="h-10 w-auto shrink-0" />
            </Link>

            {/* Vertical Divider */}
            <span className="hidden md:block w-[1px] h-6 bg-zinc-800" />

            {/* Location selector trigger button */}
            <button
              onClick={() => setShowModal(true)}
              className="hidden md:flex items-center gap-1.5 text-zinc-300 hover:text-white font-medium text-sm transition duration-150 cursor-pointer focus:outline-none"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 text-zinc-400">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
              </svg>
              <span>{loading ? "Locating..." : (selectedCity?.name || "Select City")}</span>
            </button>

            {/* Vertical Divider */}
            <span className="hidden md:block w-[1px] h-6 bg-zinc-800" />

            {/* Navigation links */}
            <div className="hidden lg:flex items-center gap-6 text-sm font-semibold text-zinc-300">
              {/* Buy Dropdown Link (Megamenu) */}
              <div className="relative group py-2">
                <button className="flex items-center gap-1 hover:text-white transition-colors cursor-pointer focus:outline-none">
                  Buy
                  <svg className="w-3.5 h-3.5 text-zinc-500 group-hover:text-white transition-transform group-hover:rotate-180" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                  </svg>
                </button>
                
                {/* Buy Megamenu container */}
                <div className="absolute left-0 mt-2 w-[600px] rounded-2xl bg-[#09090b] border border-zinc-800 shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 p-6 grid grid-cols-3 gap-6 z-50">
                  {/* Column 1: Popular Searches */}
                  <div className="space-y-3">
                    <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-900 pb-1.5">Popular Searches</h4>
                    <div className="flex flex-col gap-2 text-[12px] font-medium">
                      <a href={`/sale/properties-for-sale-in-${selectedCity?.slug || "noida"}`} className="text-zinc-400 hover:text-white transition">Property in {selectedCity?.name || "Noida"}</a>
                      <a href={`/sale/properties-for-sale-in-${selectedCity?.slug || "noida"}?furnishingStatus=Fully-Furnished`} className="text-zinc-400 hover:text-white transition">Gated Flats in {selectedCity?.name || "Noida"}</a>
                      <a href={`/sale/properties-for-sale-in-${selectedCity?.slug || "noida"}`} className="text-zinc-400 hover:text-white transition">No Brokerage Flats</a>
                      <a href={`/sale/properties-for-sale-in-${selectedCity?.slug || "noida"}?maxPrice=5000000`} className="text-zinc-400 hover:text-white transition">Buy under 50 Lakhs</a>
                      <a href={`/sale/properties-for-sale-in-${selectedCity?.slug || "noida"}?bhk=2`} className="text-zinc-400 hover:text-white transition">2 BHK Flats</a>
                    </div>
                  </div>

                  {/* Column 2: Property Type */}
                  <div className="space-y-3">
                    <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-900 pb-1.5">Property Type</h4>
                    <div className="flex flex-col gap-2 text-[12px] font-medium">
                      <a href={`/sale/properties-for-sale-in-${selectedCity?.slug || "noida"}?propertyType=Apartment`} className="text-zinc-400 hover:text-white transition">Flats in {selectedCity?.name || "Noida"}</a>
                      <a href={`/sale/properties-for-sale-in-${selectedCity?.slug || "noida"}?propertyType=Builder%20Floor`} className="text-zinc-400 hover:text-white transition">Builder Floors</a>
                      <a href={`/sale/properties-for-sale-in-${selectedCity?.slug || "noida"}?propertyType=Plot`} className="text-zinc-400 hover:text-white transition">Plots / Lands</a>
                      <a href={`/sale/properties-for-sale-in-${selectedCity?.slug || "noida"}?propertyType=Villa`} className="text-zinc-400 hover:text-white transition">Villas in {selectedCity?.name || "Noida"}</a>
                      <a href={`/sale/properties-for-sale-in-${selectedCity?.slug || "noida"}?propertyType=Independent%20House`} className="text-zinc-400 hover:text-white transition">Houses in {selectedCity?.name || "Noida"}</a>
                      <a href={`/sale/properties-for-sale-in-${selectedCity?.slug || "noida"}?sectorType=Commercial&propertyType=Shop`} className="text-zinc-400 hover:text-white transition">Commercial Shops</a>
                      <a href={`/sale/properties-for-sale-in-${selectedCity?.slug || "noida"}?sectorType=Commercial&propertyType=Office%20Space`} className="text-zinc-400 hover:text-white transition">Office Spaces</a>
                    </div>
                  </div>

                  {/* Column 3: By BHK */}
                  <div className="space-y-3">
                    <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-900 pb-1.5">By BHK</h4>
                    <div className="flex flex-col gap-2 text-[12px] font-medium">
                      <a href={`/sale/properties-for-sale-in-${selectedCity?.slug || "noida"}?bhk=1`} className="text-zinc-400 hover:text-white transition">1 BHK Flats for Sale</a>
                      <a href={`/sale/properties-for-sale-in-${selectedCity?.slug || "noida"}?bhk=2`} className="text-zinc-400 hover:text-white transition">2 BHK Flats for Sale</a>
                      <a href={`/sale/properties-for-sale-in-${selectedCity?.slug || "noida"}?bhk=3`} className="text-zinc-400 hover:text-white transition">3 BHK Flats for Sale</a>
                      <a href={`/sale/properties-for-sale-in-${selectedCity?.slug || "noida"}?bhk=4`} className="text-zinc-400 hover:text-white transition">4 BHK Flats for Sale</a>
                      <a href={`/sale/properties-for-sale-in-${selectedCity?.slug || "noida"}?bhk=5`} className="text-zinc-400 hover:text-white transition">5 BHK Flats for Sale</a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Rent Dropdown Link (Megamenu) */}
              <div className="relative group py-2">
                <button className="flex items-center gap-1 hover:text-white transition-colors cursor-pointer focus:outline-none">
                  Rent
                  <svg className="w-3.5 h-3.5 text-zinc-500 group-hover:text-white transition-transform group-hover:rotate-180" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                  </svg>
                </button>
                
                {/* Rent Megamenu container */}
                <div className="absolute left-[-150px] mt-2 w-[650px] rounded-2xl bg-[#09090b] border border-zinc-800 shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 p-6 grid grid-cols-3 gap-6 z-50">
                  {/* Column 1: Popular Searches */}
                  <div className="space-y-3">
                    <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-900 pb-1.5">Popular Searches</h4>
                    <div className="flex flex-col gap-2 text-[12px] font-medium">
                      <a href={`/rent/properties-for-rent-in-${selectedCity?.slug || "noida"}`} className="text-zinc-400 hover:text-white transition">Rentals in {selectedCity?.name || "Noida"}</a>
                      <a href={`/rent/properties-for-rent-in-${selectedCity?.slug || "noida"}?furnishingStatus=Fully-Furnished`} className="text-zinc-400 hover:text-white transition">Furnished Flats for Rent</a>
                      <a href={`/rent/properties-for-rent-in-${selectedCity?.slug || "noida"}?furnishingStatus=Fully-Furnished`} className="text-zinc-400 hover:text-white transition">Gated Flats for Rent</a>
                      <a href={`/rent/properties-for-rent-in-${selectedCity?.slug || "noida"}?bhk=2`} className="text-zinc-400 hover:text-white transition">2 BHK Flats for Rent</a>
                    </div>
                  </div>

                  {/* Column 2: Property Type */}
                  <div className="space-y-3">
                    <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-900 pb-1.5">Property Type</h4>
                    <div className="flex flex-col gap-2 text-[12px] font-medium">
                      <a href={`/rent/properties-for-rent-in-${selectedCity?.slug || "noida"}?propertyType=Builder%20Floor`} className="text-zinc-400 hover:text-white transition">Builder Floor for Rent</a>
                      <a href={`/rent/properties-for-rent-in-${selectedCity?.slug || "noida"}?propertyType=Apartment`} className="text-zinc-400 hover:text-white transition">Flats for Rent</a>
                      <a href={`/rent/properties-for-rent-in-${selectedCity?.slug || "noida"}?propertyType=PG`} className="text-zinc-400 hover:text-white transition">PG in {selectedCity?.name || "Noida"}</a>
                      <a href={`/rent/properties-for-rent-in-${selectedCity?.slug || "noida"}?propertyType=Independent%20House`} className="text-zinc-400 hover:text-white transition">Houses for Rent</a>
                      <a href={`/rent/properties-for-rent-in-${selectedCity?.slug || "noida"}?propertyType=Villa`} className="text-zinc-400 hover:text-white transition">Villa for Rent</a>
                      <a href={`/rent/properties-for-rent-in-${selectedCity?.slug || "noida"}?sectorType=Commercial&propertyType=Office%20Space`} className="text-zinc-400 hover:text-white transition">Office Space for Rent</a>
                      <a href={`/rent/properties-for-rent-in-${selectedCity?.slug || "noida"}?sectorType=Commercial&propertyType=Shop`} className="text-zinc-400 hover:text-white transition">Shop for Rent</a>
                    </div>
                  </div>

                  {/* Column 3: By BHK */}
                  <div className="space-y-3">
                    <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-900 pb-1.5">By BHK</h4>
                    <div className="flex flex-col gap-2 text-[12px] font-medium">
                      <a href={`/rent/properties-for-rent-in-${selectedCity?.slug || "noida"}?bhk=1`} className="text-zinc-400 hover:text-white transition">1 RK/1 BHK for Rent</a>
                      <a href={`/rent/properties-for-rent-in-${selectedCity?.slug || "noida"}?bhk=2`} className="text-zinc-400 hover:text-white transition">2 BHK Flats for Rent</a>
                      <a href={`/rent/properties-for-rent-in-${selectedCity?.slug || "noida"}?bhk=3`} className="text-zinc-400 hover:text-white transition">3 BHK Flats for Rent</a>
                      <a href={`/rent/properties-for-rent-in-${selectedCity?.slug || "noida"}?bhk=4`} className="text-zinc-400 hover:text-white transition">4 BHK Flats for Rent</a>
                      <a href={`/rent/properties-for-rent-in-${selectedCity?.slug || "noida"}?bhk=5`} className="text-zinc-400 hover:text-white transition">5 BHK Flats for Rent</a>
                      <a href={`/rent/properties-for-rent-in-${selectedCity?.slug || "noida"}?bhk=Studio`} className="text-zinc-400 hover:text-white transition">Studio Apartments</a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Services Navigation Link */}
              <Link href="/services" className="hover:text-white transition-colors">
                Services
              </Link>

              <Link href="/blogs" className="hover:text-white transition-colors">
                Blogs
              </Link>
            </div>
          </div>

          {/* Right Side: Post Property & Cart & Profile */}
          <div className="hidden lg:flex items-center gap-6">
            <button
              onClick={() => {
                if (customer) {
                  router.push("/post-property");
                } else {
                  setShowLoginModal(true);
                }
              }}
              className="px-5 py-2.5 rounded-full bg-[#16a34a] hover:bg-[#15803d] text-sm font-semibold text-white transition-all shadow-md shadow-green-900/20 cursor-pointer"
            >
              Post Property
            </button>

            <Link
              href="/contact"
              className="px-5 py-2.5 rounded-full bg-zinc-800/60 hover:bg-zinc-800 text-sm font-semibold border border-zinc-800 text-zinc-100 hover:text-white transition-all shadow-md shadow-black/10"
            >
              Contact
            </Link>

            {/* Cart Icon Toggler Badge */}
            <IconButton onClick={() => setCartOpen(true)} sx={{ color: "white", "&:hover": { color: "white" } }}>
              <Badge
                badgeContent={servicesCount}
                color="error"
                sx={{
                  "& .MuiBadge-badge": { fontSize: 10, height: 16, minWidth: 16, fontWeight: 700 }
                }}
              >
                <ShoppingBagIcon />
              </Badge>
            </IconButton>

            {customer ? (
              <div className="flex items-center">
                <IconButton onClick={handleMenuOpen} sx={{ p: 0 }}>
                  <Avatar sx={{ bgcolor: "white", color: "black", fontWeight: 800, fontSize: 14, width: 36, height: 36 }}>
                    {customer.name?.[0]?.toUpperCase()}
                  </Avatar>
                </IconButton>
                <Menu
                  anchorEl={anchorEl}
                  open={Boolean(anchorEl)}
                  onClose={handleMenuClose}
                  PaperProps={{
                    sx: {
                      bgcolor: "#0c0c0e",
                      color: "white",
                      border: "1px solid #27272a",
                      borderRadius: "16px",
                      mt: 1.5,
                      minWidth: 180,
                      p: 1,
                      boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.3)"
                    }
                  }}
                >
                  <div className="px-4 py-2 text-xs font-bold text-zinc-400 border-b border-zinc-800/80 mb-1 truncate">
                    {customer.name}
                  </div>
                  <MenuItem
                    onClick={() => { handleMenuClose(); router.push("/profile"); }}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-xs sm:text-sm text-zinc-300 hover:text-white hover:bg-zinc-900 rounded-xl cursor-pointer transition-colors"
                  >
                    <Person className="w-4 h-4 text-zinc-400" />
                    <span>My Profile</span>
                  </MenuItem>
                  <MenuItem
                    onClick={() => { handleMenuClose(); setLogoutDialogOpen(true); }}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-xs sm:text-sm text-red-400 hover:text-red-300 hover:bg-zinc-900 rounded-xl cursor-pointer transition-colors"
                  >
                    <LogoutIcon className="w-4 h-4 text-red-450" />
                    <span>Logout</span>
                  </MenuItem>
                </Menu>
              </div>
            ) : (
              <button
                onClick={() => setShowLoginModal(true)}
                className="text-sm font-semibold text-zinc-300 hover:text-white transition-colors cursor-pointer"
              >
                Login
              </button>
            )}
          </div>

          {/* Hamburger Mobile Menu Button */}
          <div className="flex lg:hidden items-center gap-3">
            {/* Mobile Cart Toggler */}
            <IconButton onClick={() => setCartOpen(true)} sx={{ color: "zinc.300" }}>
              <Badge badgeContent={servicesCount} color="error">
                <ShoppingBagIcon />
              </Badge>
            </IconButton>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-md hover:bg-zinc-900 text-zinc-400 hover:text-white transition-colors focus:outline-none"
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

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-zinc-900 bg-zinc-950">
          <div className="px-4 pt-2 pb-6 space-y-3 text-base font-medium">
            <button
              onClick={() => { setShowModal(true); setMobileMenuOpen(false); }}
              className="flex items-center gap-1.5 px-3 py-2 text-zinc-400 hover:text-white transition cursor-pointer text-left w-full focus:outline-none"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4 text-zinc-400">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
              </svg>
              <span>{loading ? "Locating..." : (selectedCity?.name || "Select City")}</span>
            </button>

            <MobileDivider />

            {/* Collapsible Buy Properties */}
            <div className="space-y-1">
              <button
                onClick={() => setMobileBuyOpen(!mobileBuyOpen)}
                className="flex items-center justify-between w-full px-3 py-2 text-sm font-bold text-zinc-300 hover:text-white rounded-md hover:bg-zinc-900 focus:outline-none"
              >
                <span>Buy Properties</span>
                <svg className={`w-4 h-4 text-zinc-500 transition-transform ${mobileBuyOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </button>
              {mobileBuyOpen && (
                <div className="pl-4 space-y-1.5 border-l border-zinc-900 ml-3.5 mt-1">
                  <a href={`/sale/properties-for-sale-in-${selectedCity?.slug || "noida"}`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs text-zinc-400 hover:text-white">Property in {selectedCity?.name || "Noida"}</a>
                  <a href={`/sale/properties-for-sale-in-${selectedCity?.slug || "noida"}?propertyType=Apartment`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs text-zinc-400 hover:text-white">Flats for Sale</a>
                  <a href={`/sale/properties-for-sale-in-${selectedCity?.slug || "noida"}?propertyType=Plot`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs text-zinc-400 hover:text-white">Plots / Lands</a>
                  <a href={`/sale/properties-for-sale-in-${selectedCity?.slug || "noida"}?propertyType=Villa`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs text-zinc-400 hover:text-white">Villas for Sale</a>
                  <a href={`/sale/properties-for-sale-in-${selectedCity?.slug || "noida"}?bhk=2`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs text-zinc-400 hover:text-white">2 BHK Flats</a>
                </div>
              )}
            </div>

            {/* Collapsible Rent Properties */}
            <div className="space-y-1">
              <button
                onClick={() => setMobileRentOpen(!mobileRentOpen)}
                className="flex items-center justify-between w-full px-3 py-2 text-sm font-bold text-zinc-300 hover:text-white rounded-md hover:bg-zinc-900 focus:outline-none"
              >
                <span>Rent Properties</span>
                <svg className={`w-4 h-4 text-zinc-500 transition-transform ${mobileRentOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
              </button>
              {mobileRentOpen && (
                <div className="pl-4 space-y-1.5 border-l border-zinc-900 ml-3.5 mt-1">
                  <a href={`/rent/properties-for-rent-in-${selectedCity?.slug || "noida"}`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs text-zinc-400 hover:text-white">Rentals in {selectedCity?.name || "Noida"}</a>
                  <a href={`/rent/properties-for-rent-in-${selectedCity?.slug || "noida"}?propertyType=Apartment`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs text-zinc-400 hover:text-white">Flats for Rent</a>
                  <a href={`/rent/properties-for-rent-in-${selectedCity?.slug || "noida"}?propertyType=PG`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs text-zinc-400 hover:text-white">PG / Hostels</a>
                  <a href={`/rent/properties-for-rent-in-${selectedCity?.slug || "noida"}?bhk=2`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-1.5 text-xs text-zinc-400 hover:text-white">2 BHK Rentals</a>
                </div>
              )}
            </div>

            <Link
              href="/services"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md hover:bg-zinc-900 hover:text-white text-zinc-300"
            >
              Services
            </Link>

            <Link
              href="/blogs"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md hover:bg-zinc-900 hover:text-white text-zinc-300"
            >
              Blogs
            </Link>

            <MobileDivider />

            <div className="pt-2 flex flex-col gap-3">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (customer) {
                    router.push("/post-property");
                  } else {
                    setShowLoginModal(true);
                  }
                }}
                className="w-full text-center px-4 py-3 rounded-full bg-[#16a34a] hover:bg-[#15803d] text-sm font-semibold text-white focus:outline-none cursor-pointer"
              >
                Post Property
              </button>

              <Link
                href="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center px-4 py-3 rounded-full bg-zinc-800 text-sm font-semibold hover:bg-zinc-700 text-white"
              >
                Contact
              </Link>

              {customer ? (
                <div className="px-3 py-2 flex items-center justify-between bg-zinc-900 rounded-xl">
                  <span className="text-sm font-bold text-zinc-200">Hi, {customer.name}</span>
                  <button
                    onClick={() => { setLogoutDialogOpen(true); setMobileMenuOpen(false); }}
                    className="text-xs font-bold text-red-400 hover:text-red-300"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => { setShowLoginModal(true); setMobileMenuOpen(false); }}
                  className="w-full text-center px-4 py-3 rounded-full border border-zinc-800 text-sm font-semibold hover:bg-zinc-900 text-zinc-300 hover:text-white focus:outline-none"
                >
                  Login
                </button>
              )}
            </div>

          </div>
        </div>
      )}

      {/* Professional Minimalist Logout Confirmation Dialog */}
      <Dialog
        open={logoutDialogOpen}
        onClose={() => setLogoutDialogOpen(false)}
        PaperProps={{
          className: "bg-white border border-zinc-150 rounded-2xl shadow-xl max-w-[360px] w-full",
          style: { backgroundColor: "#ffffff" }
        }}
      >
        <div className="p-6 space-y-5 text-center sm:text-left">
          {/* Header Row with alert badge */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center border border-amber-200 shrink-0">
              <LogoutIcon className="w-5 h-5 text-amber-600" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-zinc-950 tracking-tight">
                Log Out of Estind
              </h3>
              <p className="text-xs text-zinc-500 font-medium leading-relaxed">
                Are you sure you want to end your active session? You will need to request a new verification OTP code to access your profile settings.
              </p>
            </div>
          </div>

          {/* Action Buttons Panel */}
          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              onClick={() => setLogoutDialogOpen(false)}
              className="px-4 py-2 text-xs font-bold text-zinc-600 hover:text-zinc-900 border border-zinc-200 hover:bg-zinc-50 rounded-xl transition duration-150 cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                setLogoutDialogOpen(false);
                logout();
              }}
              className="px-4 py-2 text-xs font-bold text-white bg-zinc-950 hover:bg-zinc-900 rounded-xl transition duration-150 cursor-pointer"
            >
              Log Out
            </button>
          </div>
        </div>
      </Dialog>
    </nav>
  );
}

function MobileDivider() {
  return <div className="h-[1px] bg-zinc-900 my-1 mx-3" />;
}
