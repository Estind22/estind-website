import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import BlogData from "../components/BlogData";
import LatestBlogsSidebar from "../components/LatestBlogsSidebar";
import { API_ROUTES } from "@/lib/api";
import {
  absoluteUrl,
  DEFAULT_OG_IMAGE,
  fetchServerJson,
  SITE_LOGO,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo";

export const revalidate = 60;

async function getBlogData(slug) {
  return fetchServerJson(API_ROUTES.BLOG_BY_SLUG(slug), { revalidate: 60 });
}

async function getLatestBlogs(limit = 3) {
  const data = await fetchServerJson(API_ROUTES.BLOGS_LATEST(limit), {
    revalidate: 60,
  });
  return Array.isArray(data) ? data : [];
}

// Dynamic SEO Metadata
export async function generateMetadata({ params: paramsPromise }) {
  const params = await paramsPromise;
  const blog = await getBlogData(params.slug);

  if (!blog) {
    return {
      title: "Blog Not Found",
      description: "The requested blog post does not exist.",
      robots: { index: false, follow: true },
    };
  }

  const blogPath = `/blogs/${blog.slug}`;
  const blogUrl = absoluteUrl(blogPath);

  return {
    title: blog.seo?.metaTitle || `${blog.title} | Estind Blog`,
    description: blog.seo?.metaDescription || blog.excerpt,
    keywords: [
      blog.title,
      ...(blog.seo?.metaKeywords || []),
      "Estind Blog",
      "Real Estate Insights",
    ],
    alternates: { canonical: blog.seo?.canonicalUrl || blogPath },
    openGraph: {
      title: blog.title,
      description: blog.excerpt,
      url: blogUrl,
      siteName: SITE_NAME,
      type: "article",
      images: [
        {
          url: blog.image || DEFAULT_OG_IMAGE,
          alt: blog.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: blog.title,
      description: blog.excerpt,
      images: [blog.image || DEFAULT_OG_IMAGE],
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
    notFound();
  }

  const blogUrl = absoluteUrl(`/blogs/${blog.slug}`);

  const blogSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: blog.title,
    description: blog.excerpt,
    image: blog.image || DEFAULT_OG_IMAGE,
    author: { "@type": "Organization", name: SITE_NAME },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      logo: { "@type": "ImageObject", url: SITE_LOGO },
    },
    datePublished: blog.createdAt,
    dateModified: blog.updatedAt,
    mainEntityOfPage: { "@type": "WebPage", "@id": blogUrl },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: "Blogs",
        item: absoluteUrl("/blogs"),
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

      <div className="w-full bg-transparent min-h-screen">
        {/* Framed Hero Banner */}
        <div className="bg-transparent">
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
