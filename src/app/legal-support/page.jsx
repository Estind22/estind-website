import React from "react";
import { redirect } from "next/navigation";
import { API_ROUTES } from "@/lib/api";
import { LEGAL_FAQS } from "@/data/seoContent";
import {
  absoluteUrl,
  DEFAULT_OG_IMAGE,
  fetchServerJson,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo";
import LegalSupportClient from "./LegalSupportClient";

export const revalidate = 60;

export const metadata = {
  title: "Property Legal Support | Rent Agreements, Sale Deeds & Title Check",
  description:
    "Request Rent & Lease Agreements, Sale Deeds, Property Title Verification, Power of Attorney, and Gift Deeds online on Estind with zero upfront payment.",
  keywords: [
    "Rent Agreement Noida",
    "Sale Deed Drafting",
    "Property Title Verification",
    "Lease Agreement Online",
    "Property Legal Support Estind",
  ],
  alternates: {
    canonical: "/legal-support",
  },
  openGraph: {
    title: "Property Legal Support | Rent Agreements, Sale Deeds & Title Check - Estind",
    description:
      "Draft legally sound Rent Agreements, Sale Deeds, POA, and verify property titles online — downloaded straight to your Estind profile.",
    url: absoluteUrl("/legal-support"),
    siteName: SITE_NAME,
    type: "website",
    images: [{ url: `${SITE_URL}/legal/hero-legal.jpg`, alt: "Estind Property Legal Support" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Property Legal Support | Estind",
    description:
      "Rent agreements, sale deeds, and title verification requested online with zero upfront payment.",
    images: [`${SITE_URL}/legal/hero-legal.jpg`],
  },
};

export default async function LegalSupportPage() {
  const setting = await fetchServerJson(
    API_ROUTES.SETTING_BY_KEY("legal_support_enabled"),
    { revalidate: 60 }
  );

  if (setting && setting.value === false) {
    redirect("/");
  }

  const pageUrl = absoluteUrl("/legal-support");

  const legalServiceSchema = {
    "@context": "https://schema.org",
    "@type": "LegalService",
    name: "Estind Property Legal Support",
    description:
      "Rent and Lease Agreements, Sale Deed drafting, Property Title Verification, and Power of Attorney drafting in NCR.",
    url: pageUrl,
    image: `${SITE_URL}/legal/hero-legal.jpg` || DEFAULT_OG_IMAGE,
    provider: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
    areaServed: "IN",
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: LEGAL_FAQS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Legal Support", item: pageUrl },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(legalServiceSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <LegalSupportClient initialServiceEnabled={true} />
    </>
  );
}
