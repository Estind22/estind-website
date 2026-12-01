"use client";

import React from "react";
import PhoneIphoneIcon from "@mui/icons-material/PhoneIphone";

export default function DownloadApp() {
  return (
    <section className="bg-transparent py-14 sm:py-18 w-full">
      <div className="w-full px-4 sm:px-8 lg:px-12">
        <div className="relative rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#001f8f] via-[#0028b8] to-[#003de6] text-white px-6 py-12 sm:px-12 lg:px-16 lg:py-16 overflow-hidden shadow-xl group">
          {/* Subtle decorative glows */}
          <div className="absolute -top-32 -right-32 w-[420px] h-[420px] bg-white/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-32 -left-32 w-[360px] h-[360px] bg-blue-300/10 rounded-full blur-3xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center relative z-10">
            {/* Left Column: Descriptive text and store badges */}
            <div className="lg:col-span-7 text-left space-y-5">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider text-blue-50 bg-white/15 border border-white/20">
                <PhoneIphoneIcon className="w-3.5 h-3.5" /> ESTIND ON MOBILE
              </span>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.15] text-white">
                Get Real Estate &amp; Services on Your{" "}
                <span className="italic text-amber-300">Mobile</span>
              </h2>

              <p className="text-blue-100 text-sm sm:text-base lg:text-lg max-w-xl leading-relaxed">
                Browse verified properties, schedule site visits, and book trusted home services anytime—straight from your phone.
              </p>

              <div className="flex flex-row flex-wrap gap-4 pt-2">
                <a
                  href="#"
                  className="hover:scale-105 active:scale-95 transition-transform duration-200"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img
                    src="/gp.png"
                    alt="Get it on Google Play"
                    className="h-[48px] w-auto object-contain rounded-xl shadow-md"
                  />
                </a>
                <a
                  href="#"
                  className="hover:scale-105 active:scale-95 transition-transform duration-200"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img
                    src="/ios.png"
                    alt="Download on the App Store"
                    className="h-[48px] w-auto object-contain rounded-xl shadow-md"
                  />
                </a>
              </div>
            </div>

            {/* Right Column: Mockup */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="relative max-w-[380px] w-full transform group-hover:-translate-y-2 transition-transform duration-500 ease-out">
                <img
                  src="/about3.png"
                  alt="Estind Mobile App Mockups"
                  className="w-full h-auto object-contain drop-shadow-[0_20px_28px_rgba(0,0,0,0.35)]"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
