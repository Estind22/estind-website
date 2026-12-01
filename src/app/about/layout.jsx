import { absoluteUrl, DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/seo";

export const metadata = {
  title: "About Estind | Sustainable Luxury Living & Home Services",
  description:
    "Learn about Estind — curated residential luxury homes, architectural excellence, and trusted home care services across Noida & NCR.",
  keywords: [
    "About Estind",
    "Estind Real Estate",
    "Sustainable Homes Noida",
    "Verified Property Platform",
  ],
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About Estind | Sustainable Luxury Living & Home Services",
    description:
      "Discover Estind's mission to deliver verified properties and transparent home services across NCR.",
    url: absoluteUrl("/about"),
    siteName: SITE_NAME,
    type: "website",
    images: [{ url: DEFAULT_OG_IMAGE, alt: "About Estind" }],
  },
};

export default function AboutLayout({ children }) {
  const aboutSchema = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "About Estind",
    url: absoluteUrl("/about"),
    isPartOf: {
      "@type": "WebSite",
      name: SITE_NAME,
      url: SITE_URL,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutSchema) }}
      />
      {children}
    </>
  );
}
