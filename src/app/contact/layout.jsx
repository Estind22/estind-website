import { absoluteUrl, DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/seo";

export const metadata = {
  title: "Contact Estind | Property Enquiries & Home Services Support",
  description:
    "Get in touch with Estind for property visits, rental enquiries, builder partnerships, home service bookings, or legal documentation support.",
  keywords: [
    "Contact Estind",
    "Estind Noida Office",
    "Property Enquiry Support",
    "Home Services Customer Care",
  ],
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: "Contact Estind | Property Enquiries & Home Services Support",
    description:
      "Reach the Estind team for guided site visits, property listings, home services, or legal drafting help.",
    url: absoluteUrl("/contact"),
    siteName: SITE_NAME,
    type: "website",
    images: [{ url: DEFAULT_OG_IMAGE, alt: "Contact Estind" }],
  },
};

export default function ContactLayout({ children }) {
  const contactSchema = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "Contact Estind",
    url: absoluteUrl("/contact"),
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contactSchema) }}
      />
      {children}
    </>
  );
}
