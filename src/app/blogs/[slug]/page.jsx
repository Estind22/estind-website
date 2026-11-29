import React from "react";
import Link from "next/link";
import BlogData from "../components/BlogData";
import LatestBlogsSidebar from "../components/LatestBlogsSidebar";
import { API_ROUTES } from "@/lib/api";

export const revalidate = 60;

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

async function getBlogData(slug) {
  try {
    const res = await fetch(`${BACKEND_URL}${API_ROUTES.BLOG_BY_SLUG(slug)}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    const payload = await res.json();
    return payload?.data || null;
  } catch {
    return null;
  }
}

async function getLatestBlogs(limit = 3) {
  try {
    const res = await fetch(`${BACKEND_URL}${API_ROUTES.BLOGS_LATEST(limit)}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    const payload = await res.json();
    return Array.isArray(payload?.data) ? payload.data : [];
  } catch {
    return [];
  }
}

// Dynamic SEO Metadata
export async function generateMetadata({ params: paramsPromise }) {
  const params = await paramsPromise;
  const blog = await getBlogData(params.slug);

  if (!blog) {
    return {
      title: "Blog Not Found | Estind",
      description: "The requested blog post does not exist.",
    };
  }

  const siteUrl = "https://www.estind.com";
  const blogUrl = `${siteUrl}/blogs/${blog.slug}`;

  return {
    title: `${blog.seo?.metaTitle || blog.title} | Estind Blog`,
    description: blog.seo?.metaDescription || blog.excerpt,
    keywords: [
      blog.title,
      ...(blog.seo?.metaKeywords || []),
      "Estind Blog",
      "Real Estate Insights",
    ],
    alternates: { canonical: blog.seo?.canonicalUrl || blogUrl },
    openGraph: {
      title: blog.title,
      description: blog.excerpt,
      url: blogUrl,
      siteName: "Estind",
      type: "article",
      images: [
        {
          url:
            blog.image ||
            "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1200&q=80",
          alt: blog.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: blog.title,
      description: blog.excerpt,
    },
  };
}

export default async function BlogDetailsPage({ params: paramsPromise }) {
  const params = await paramsPromise;
  const [blog, latestBlogs] = await Promise.all([
    getBlogData(params.slug),
    getLatestBlogs(3),
  ]);

  if (!blog) {
    return (
      <div className="max-w-3xl mx-auto py-24 text-center px-4">
        <h1 className="text-2xl font-bold text-zinc-800 mb-2">
          Blog Not Found
        </h1>
        <p className="text-zinc-500 mb-6">
          The blog post you are looking for does not exist or has been removed.
        </p>
        <Link
          href="/blogs"
          className="px-6 py-2.5 rounded-full bg-[#0028b8] text-sm font-semibold hover:bg-[#001f8f] text-white transition"
        >
          Back to Blogs
        </Link>
      </div>
    );
  }

  const siteUrl = "https://www.estind.com";
  const blogUrl = `${siteUrl}/blogs/${blog.slug}`;

  const blogSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: blog.title,
    description: blog.excerpt,
    image:
      blog.image ||
      "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1200&q=80",
    author: { "@type": "Organization", name: "Estind" },
    publisher: {
      "@type": "Organization",
      name: "Estind",
      logo: { "@type": "ImageObject", url: `${siteUrl}/logo.png` },
    },
    datePublished: blog.createdAt,
    dateModified: blog.updatedAt,
    mainEntityOfPage: { "@type": "WebPage", "@id": blogUrl },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: "Blogs",
        item: `${siteUrl}/blogs`,
      },
      { "@type": "ListItem", position: 3, name: blog.title, item: blogUrl },
    ],
  };

  return (
    <>
      {/* Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <div className="w-full bg-gradient-to-br from-[#edf2fa] via-[#f1f5f9] to-[#e6eef9] min-h-screen">
        {/* Framed Hero Banner */}
        <div className="bg-white border-b border-slate-200/80">
          <div className="w-full lg:w-[85%] mx-auto px-4 sm:px-6 pt-4 pb-8">
            <div className="w-full h-64 sm:h-80 md:h-96 relative overflow-hidden rounded-2xl sm:rounded-3xl shadow-xl">
              <img
                src={
                  blog.image ||
                  "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1600&q=80"
                }
                alt={blog.title}
                className="w-full h-full object-cover"
              />
              {/* Dark gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/40 to-transparent" />

              {/* Hero text on image */}
              <div className="absolute bottom-0 left-0 right-0 px-6 sm:px-10 py-8">
                {/* Breadcrumbs */}
                <nav className="flex text-xs text-slate-200 mb-3 items-center gap-2 font-medium">
                  <Link href="/" className="hover:text-white transition-colors">
                    Home
                  </Link>
                  <span>/</span>
                  <Link href="/blogs" className="hover:text-white transition-colors">
                    Blogs
                  </Link>
                  <span>/</span>
                  <span className="text-blue-200 truncate max-w-xs">{blog.title}</span>
                </nav>
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white leading-tight drop-shadow-sm max-w-3xl">
                  {blog.title}
                </h1>
                <div className="flex items-center gap-4 mt-3 text-xs text-slate-200">
                  <span className="font-semibold text-white">
                    By {blog.author || "Admin"}
                  </span>
                  <span className="w-1 h-1 rounded-full bg-blue-300" />
                  <span>
                    {new Date(blog.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Two-column Layout */}
        <div className="w-full lg:w-[85%] mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8 items-start">
          {/* Left: Blog Content */}
          <article className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
            <BlogData blog={blog} hideHeader />
          </article>

          {/* Right: Sticky Sidebar */}
          <div className="lg:sticky lg:top-24 flex flex-col gap-6">
            <LatestBlogsSidebar latestBlogs={latestBlogs} />
          </div>
        </div>
      </div>
    </>
  );
}
