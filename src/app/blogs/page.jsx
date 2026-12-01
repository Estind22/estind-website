import React from "react";
import BlogList from "./components/BlogList";
import { API_ROUTES } from "@/lib/api";

export const revalidate = 60; // SSR revalidation time in seconds

async function fetchBlogs() {
  try {
    const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";
    const res = await fetch(`${apiBase}${API_ROUTES.BLOGS}?status=published`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) {
      console.error("Failed to fetch blogs from API:", res.statusText);
      return [];
    }
    const payload = await res.json();
    return Array.isArray(payload?.data?.blogs) ? payload.data.blogs : [];
  } catch (error) {
    console.error("Error fetching blogs:", error);
    return [];
  }
}

export default async function BlogsPage() {
  const blogs = await fetchBlogs();

  return (
    <div className="w-full bg-transparent min-h-screen pb-16">
      {/* Framed Cobalt Blue Hero Card */}
      <section className="w-full px-4 sm:px-8 lg:px-12 pt-4 sm:pt-6 pb-8">
        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#0e44f5] via-[#0028b8] to-[#00145c] text-white px-6 sm:px-12 lg:px-16 py-12 sm:py-16 shadow-2xl shadow-blue-950/20">
          {/* Subtle Architectural Grid Overlay */}
          <div
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)",
              backgroundSize: "48px 48px",
            }}
          />
          <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-sky-400/20 blur-3xl" />

          <div className="relative z-10 text-center max-w-2xl mx-auto">
            <h1 className="font-extrabold text-3xl sm:text-5xl tracking-tight leading-[1.12]">
              Read Our <span className="italic text-amber-300">Blogs</span>
            </h1>

            <p className="mt-3 text-sm sm:text-base text-blue-100/85 leading-relaxed font-medium">
              Helpful insights, real estate market guides, and home care articles
              written by experts at Estind.
            </p>
          </div>
        </div>
      </section>

      {/* Main Grid Content (slightly narrower than Hero header) */}
      <div className="w-full lg:w-[82%] mx-auto px-4 sm:px-6 pt-2">
        <BlogList blogs={blogs} />
      </div>
    </div>
  );
}
