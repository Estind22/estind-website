import React from "react";

export const metadata = {
  title: {
    absolute: "Estind | Coming Soon",
  },
  description:
    "Estind is launching soon — verified properties for sale and rent, curated residential projects, trusted home services, and property legal support.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ComingSoonPage() {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-gradient-to-br from-[#06133a] via-[#0a2166] to-[#0028b8] text-white flex items-center justify-center px-6 sm:px-10 py-12">
      {/* Subtle Architectural Grid & Ambient Glows */}
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
      <div className="pointer-events-none absolute -top-32 right-0 w-96 h-96 rounded-full bg-sky-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 left-0 w-96 h-96 rounded-full bg-amber-300/10 blur-3xl" />

      <div className="relative z-10 max-w-3xl w-full mx-auto text-center space-y-6">
        <div className="inline-flex items-center justify-center bg-white/95 px-5 py-2.5 rounded-2xl shadow-lg">
          <img src="/logo.png" alt="Estind Logo" className="h-9 w-auto" />
        </div>

        <div>
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-300 bg-white/10 border border-white/15 px-4 py-1.5 rounded-full">
            <span className="w-2 h-2 rounded-full bg-amber-300 animate-pulse" />
            Launching Soon
          </span>
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.1]">
          Your Smarter Way to{" "}
          <span className="italic text-amber-300">Buy, Rent &amp; Care</span>{" "}
          for Homes
        </h1>

        <p className="text-sm sm:text-base text-blue-100/85 max-w-xl mx-auto leading-relaxed font-medium">
          We&apos;re putting the finishing touches on{" "}
          <strong className="text-white">Estind</strong> — verified residential &amp;
          commercial properties, curated projects, trusted home services, and
          hassle-free legal support.
        </p>
      </div>
    </div>
  );
}
