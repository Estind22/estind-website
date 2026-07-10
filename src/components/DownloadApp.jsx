"use client";

import React from "react";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import PhoneIphoneIcon from "@mui/icons-material/PhoneIphone";

export default function DownloadApp() {
  return (
    <section className="relative bg-zinc-950 text-white py-16 lg:py-24 overflow-hidden border-y border-zinc-900 w-full group">

      {/* Premium glowing background context shapes */}
      <div className="absolute -top-40 -left-40 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-3xl group-hover:bg-emerald-500/15 transition-all duration-700 pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-[400px] h-[400px] bg-amber-500/5 rounded-full blur-3xl group-hover:bg-amber-500/10 transition-all duration-700 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">

          {/* Left Column: Descriptive text and credentials */}
          <div className="lg:col-span-6 text-left space-y-6">

            {/* Tagline Badge */}
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-400/10 border border-emerald-400/20">
              <PhoneIphoneIcon className="w-3.5 h-3.5" /> ESTIND ON MOBILE
            </span>

            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-none text-white">
              Get Real Estate in your <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-amber-300">Mobile</span>
            </h2>

            <p className="text-zinc-400 text-base sm:text-lg max-w-xl leading-relaxed font-medium">
              Find premium residences, schedule tours with local keyman agents, track listings, and get instant updates on bookings straight from your phone.
            </p>

            <div className="flex flex-row flex-wrap gap-4 pt-2">
              <a
                href="#"
                className="hover:scale-105 hover:brightness-110 active:scale-95 transition-all duration-300 transform"
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  src="/gp.png"
                  alt="Get it on Google Play"
                  className="h-[48px] w-auto object-contain rounded-xl shadow-lg border border-white/5"
                />
              </a>
              <a
                href="#"
                className="hover:scale-105 hover:brightness-110 active:scale-95 transition-all duration-300 transform"
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  src="/ios.png"
                  alt="Download on the App Store"
                  className="h-[48px] w-auto object-contain rounded-xl shadow-lg border border-white/5"
                />
              </a>
            </div>
          </div>

          {/* Right Column: Premium Mockup with Active Hover Effect */}
          <div className="lg:col-span-6 flex justify-center lg:justify-end">
            <div className="relative max-w-[450px] w-full transform group-hover:-translate-y-4 group-hover:scale-105 group-hover:rotate-1 transition-all duration-500 ease-out">
              {/* Blur backdrop behind mockup */}
              <div className="absolute inset-0 bg-emerald-500/10 rounded-full filter blur-2xl opacity-50 group-hover:opacity-100 transition-opacity pointer-events-none" />

              <img
                src="/about3.png"
                alt="Estind Mobile App Mockups"
                className="w-full h-auto object-contain drop-shadow-[0_25px_30px_rgba(0,0,0,0.6)] relative z-10"
              />
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
