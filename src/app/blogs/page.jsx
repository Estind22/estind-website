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
    <div className="w-full bg-gradient-to-br from-[#edf2fa] via-[#f1f5f9] to-[#e6eef9] min-h-screen">
      {/* Light Header Band */}
      <div className="w-full bg-white border-b border-slate-200/80 py-12 sm:py-16">
        <div className="w-full lg:w-[85%] mx-auto px-4 sm:px-6 text-center">
          <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#0028b8] bg-blue-50 px-3.5 py-1.5 rounded-full mb-3">
            Estind Journal
          </span>
          <h1 className="font-extrabold text-4xl md:text-5xl mb-3 tracking-tight text-slate-900">
            Read Our <span className="text-[#0028b8]">Blogs</span>
          </h1>
          <p className="max-w-2xl mx-auto text-sm md:text-base text-slate-500">
            Helpful insights, real estate market guides, and home care articles written by experts at Estind.
          </p>
        </div>
      </div>

      {/* Main Grid Content */}
      <div className="w-full lg:w-[85%] mx-auto px-4 sm:px-6 py-12">
        <BlogList blogs={blogs} />
      </div>
    </div>
  );
}
