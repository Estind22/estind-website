// app/blogs/layout.jsx
import { absoluteUrl, SITE_LOGO, SITE_NAME } from "@/lib/seo";

const blogsUrl = absoluteUrl("/blogs");

export const metadata = {
  title: "Real Estate & Architecture Blogs | Construction & Design Insights",
  description:
    "Explore expert insights from Estind on real estate trends, architecture guidelines, interior design schemes, construction tips, and property innovations.",
  keywords: [
    "Estind Blog",
    "Real Estate Blog",
    "Architecture Blog",
    "Interior Design Trends",
    "Construction Guidelines Noida",
    "Property Investment Articles"
  ],
  alternates: {
    canonical: "/blogs",
  },
  openGraph: {
    title: "Real Estate & Architecture Blogs | Estind",
    description:
      "Stay updated with the latest trends in luxury properties, custom architecture, interior design, and Noida real estate markets.",
    url: blogsUrl,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Estind Blog | Real Estate & Design Insights",
    description:
      "Insights on custom homes, villa design, architecture parameters, and Noida property investments.",
  },
};

export default function Layout({ children }) {
  return (
    <>
      {/* Blog Collection Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Blog",
            name: "Estind Blog",
            url: blogsUrl,
            description:
              "Real estate, architecture designs, construction, and property insights by Estind.",
            publisher: {
              "@type": "Organization",
              name: SITE_NAME,
              logo: {
                "@type": "ImageObject",
                url: SITE_LOGO
              }
            }
          }),
        }}
      />
      {children}
    </>
  );
}
