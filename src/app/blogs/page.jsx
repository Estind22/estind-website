import React from 'react';
import BlogList from './components/BlogList';
import { API_ROUTES } from '@/lib/api';

export const revalidate = 60; // SSR revalidation time in seconds

async function fetchBlogs() {
  try {
    const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";
    const res = await fetch(`${apiBase}${API_ROUTES.BLOGS}?status=published`, {
      next: { revalidate: 60 }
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
    <div className="w-full">
      {/* Enhanced Hero Section */}
      <div
        className="w-full py-16 sm:py-20 mb-8"
        style={{
          background: "radial-gradient(circle at center, #1e293b 0%, #030712 100%)",
        }}
      >
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="font-bold text-4xl md:text-5xl lg:text-6xl mb-3 tracking-tight text-white">
            Read Our Blogs
          </h1>
          <p className="max-w-2xl mx-auto text-sm md:text-base text-zinc-400">
            Helpful insights and articles written by real estate and design experts at Estind.
          </p>
        </div>
      </div>

      {/* Main Grid Content */}
      <div className="max-w-7xl mx-auto px-4 pb-16">
        <BlogList blogs={blogs} />
      </div>
    </div>
  );
}
