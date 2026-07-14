"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { API_ROUTES } from "@/lib/api";
import BlogCard from "@/app/blogs/components/BlogCard";

export default function LatestBlogs() {
  const [latestBlogs, setLatestBlogs] = useState([]);
  const [blogsLoading, setBlogsLoading] = useState(true);

  useEffect(() => {
    async function fetchLatestBlogs() {
      try {
        const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";
        const res = await fetch(`${apiBase}${API_ROUTES.BLOGS}?status=published&limit=3`);
        if (res.ok) {
          const payload = await res.json();
          const blogs = Array.isArray(payload?.data?.blogs) ? payload.data.blogs : [];
          setLatestBlogs(blogs.slice(0, 3));
        }
      } catch (error) {
        console.error("Error fetching blogs in LatestBlogs:", error);
      } finally {
        setBlogsLoading(false);
      }
    }
    fetchLatestBlogs();
  }, []);

  return (
    <section className="py-20 bg-white border-t border-zinc-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12">
          <div className="text-left">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full">
              NEWS & ARTICLES
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-zinc-900 tracking-tight mt-4">
              Latest Insights & Guides
            </h2>
            <p className="text-zinc-600 mt-2 text-sm sm:text-base max-w-xl">
              Stay updated with modern architectural trends, sustainable luxury developments, and real estate guidance.
            </p>
          </div>
          <Link
            href="/blogs"
            className="mt-4 md:mt-0 px-5 py-2.5 border border-zinc-200 rounded-full text-xs font-bold text-zinc-700 hover:bg-zinc-50 hover:border-zinc-300 transition-colors"
          >
            View All Articles →
          </Link>
        </div>

        {blogsLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-8 h-8 border-2 border-zinc-200 border-t-emerald-600 rounded-full animate-spin"></div>
          </div>
        ) : latestBlogs.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-zinc-200 rounded-2xl bg-zinc-50/50">
            <span className="text-3xl">📝</span>
            <p className="text-zinc-500 text-sm mt-3 font-semibold">No recent blog posts found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {latestBlogs.map((blog) => (
              <div key={blog._id || blog.slug} className="h-full">
                <BlogCard blog={blog} />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
