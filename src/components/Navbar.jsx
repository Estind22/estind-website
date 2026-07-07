"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useLocation } from "@/components/LocationContext";
import { useAuth } from "@/components/AuthContext";
import { useCart } from "@/components/CartContext";
import { Badge, Avatar, Menu, MenuItem, Divider, IconButton } from "@mui/material";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";

import { useRouter } from "next/navigation";

export default function Navbar() {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { selectedCity, setShowModal, loading } = useLocation();
  const { customer, setShowLoginModal, logout } = useAuth();
  const { cartItems, setCartOpen } = useCart();
  const [anchorEl, setAnchorEl] = useState(null);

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
              {/* Buy Dropdown Link */}
              <div className="relative group py-2">
                <button className="flex items-center gap-1 hover:text-white transition-colors cursor-pointer">
                  Buy
                  <svg className="w-3.5 h-3.5 text-zinc-500 group-hover:text-white transition-transform group-hover:rotate-180" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                  </svg>
                </button>
                <div className="absolute left-0 mt-2 w-48 rounded-lg bg-zinc-950 border border-zinc-800 shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 p-1.5">
                  <Link href="/buy/apartments" className="block px-3 py-2 text-xs rounded-md text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors">Apartments</Link>
                  <Link href="/buy/villas" className="block px-3 py-2 text-xs rounded-md text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors">Villas</Link>
                  <Link href="/buy/plots" className="block px-3 py-2 text-xs rounded-md text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors">Plots</Link>
                </div>
              </div>

              {/* Rent Dropdown Link */}
              <div className="relative group py-2">
                <button className="flex items-center gap-1 hover:text-white transition-colors cursor-pointer">
                  Rent
                  <svg className="w-3.5 h-3.5 text-zinc-500 group-hover:text-white transition-transform group-hover:rotate-180" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                  </svg>
                </button>
                <div className="absolute left-0 mt-2 w-48 rounded-lg bg-zinc-950 border border-zinc-800 shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 p-1.5">
                  <Link href="/rent/residential" className="block px-3 py-2 text-xs rounded-md text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors">Residential Rent</Link>
                  <Link href="/rent/commercial" className="block px-3 py-2 text-xs rounded-md text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors">Commercial Rent</Link>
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
            <Link
              href="/post-property"
              className="px-5 py-2.5 rounded-full bg-zinc-800/60 hover:bg-zinc-800 text-sm font-semibold border border-zinc-800 text-zinc-100 hover:text-white transition-all shadow-md shadow-black/10"
            >
              Post Property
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
                    sx: { bgcolor: "#09090b", color: "white", border: 1, borderColor: "zinc.800", borderRadius: 3, mt: 1 }
                  }}
                >
                  <MenuItem disabled sx={{ color: "grey.400", fontSize: 12, fontWeight: 700 }}>
                    {customer.name}
                  </MenuItem>
                  <MenuItem 
                    onClick={() => { handleMenuClose(); router.push("/profile"); }}
                    sx={{ fontSize: 13, fontWeight: 600, "&:hover": { bgcolor: "zinc.900" } }}
                  >
                    My Profile
                  </MenuItem>
                  <Divider sx={{ bgcolor: "zinc.800" }} />
                  <MenuItem
                    onClick={() => { handleMenuClose(); logout(); }}
                    sx={{ color: "red.400", fontSize: 13, fontWeight: 600, "&:hover": { bgcolor: "zinc.900" } }}
                  >
                    Logout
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

            <div className="space-y-1">
              <span className="block px-3 py-1.5 text-xs text-zinc-600 font-bold uppercase tracking-wider">Buy Properties</span>
              <Link href="/buy/apartments" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 text-sm text-zinc-400 hover:text-white rounded-md hover:bg-zinc-900">Apartments</Link>
              <Link href="/buy/villas" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 text-sm text-zinc-400 hover:text-white rounded-md hover:bg-zinc-900">Villas</Link>
            </div>

            <div className="space-y-1">
              <span className="block px-3 py-1.5 text-xs text-zinc-600 font-bold uppercase tracking-wider">Rent Properties</span>
              <Link href="/rent/residential" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 text-sm text-zinc-400 hover:text-white rounded-md hover:bg-zinc-900">Residential</Link>
              <Link href="/rent/commercial" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 text-sm text-zinc-400 hover:text-white rounded-md hover:bg-zinc-900">Commercial</Link>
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
              <Link
                href="/post-property"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center px-4 py-3 rounded-full bg-zinc-800 text-sm font-semibold hover:bg-zinc-700 text-white"
              >
                Post Property
              </Link>

              {customer ? (
                <div className="px-3 py-2 flex items-center justify-between bg-zinc-900 rounded-xl">
                  <span className="text-sm font-bold text-zinc-200">Hi, {customer.name}</span>
                  <button
                    onClick={() => { logout(); setMobileMenuOpen(false); }}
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
    </nav>
  );
}

function MobileDivider() {
  return <div className="h-[1px] bg-zinc-900 my-1 mx-3" />;
}
