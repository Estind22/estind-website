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
    <section className="py-16 sm:py-20 bg-gradient-to-b from-white to-[#f8fafc] border-t border-slate-200/80 w-full">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 gap-4">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Latest <span className="text-[#0028b8]">Insights &amp; Guides</span>
          </h2>
          <Link
            href="/blogs"
            className="px-5 py-2.5 border border-slate-200 rounded-full text-sm font-semibold text-slate-700 hover:text-[#0028b8] hover:border-[#0028b8] hover:bg-blue-50/40 transition-colors shrink-0"
          >
            View All Articles →
          </Link>
        </div>

        {blogsLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-8 h-8 border-2 border-blue-100 border-t-[#0028b8] rounded-full animate-spin"></div>
          </div>
        ) : latestBlogs.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-slate-200 rounded-2xl bg-white">
            <span className="text-3xl">📝</span>
            <p className="text-slate-500 text-sm mt-3 font-semibold">No recent blog posts found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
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
