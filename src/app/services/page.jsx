import React from "react";
import { API_ROUTES } from "@/lib/api";
import {
  absoluteUrl,
  DEFAULT_OG_IMAGE,
  fetchServerJson,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo";
import ServicesClient from "./ServicesClient";

export const revalidate = 120;

export const metadata = {
  title: "Home Cleaning, Repair & Maintenance Services",
  description:
    "Book verified home cleaning, AC servicing, plumbing, electrical, painting, and repair experts near you across Noida & NCR on Estind.",
  keywords: [
    "Estind Home Services",
    "Home Cleaning Noida",
    "AC Repair Services",
    "Plumbing Services",
    "Bathroom Cleaning Services",
  ],
  alternates: {
    canonical: "/services",
  },
  openGraph: {
    title: "Home Cleaning, Repair & Maintenance Services | Estind",
    description:
      "Book trusted, background-verified home professionals with transparent package pricing on Estind.",
    url: absoluteUrl("/services"),
    siteName: SITE_NAME,
    type: "website",
    images: [{ url: DEFAULT_OG_IMAGE, alt: "Estind Home Services" }],
  },
};

export default async function ServicesPage() {
  const citiesData = await fetchServerJson(`${API_ROUTES.CITIES}?active=true`, {
    revalidate: 120,
  });
  const cities = Array.isArray(citiesData?.cities) ? citiesData.cities : [];
  const defaultCity =
    cities.find((c) => c.slug === "noida") || cities[0] || null;

  let initialCategories = [];
  if (defaultCity?._id) {
    const hierarchy = await fetchServerJson(
      `${API_ROUTES.SERVICE_HIERARCHY}?city=${defaultCity._id}`,
      { revalidate: 120 }
    );
    if (Array.isArray(hierarchy)) {
      initialCategories = hierarchy;
    }
  }

  const catalogSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Estind Home Services",
    url: absoluteUrl("/services"),
    description:
      "Verified home cleaning, repair, and maintenance packages by Estind.",
    provider: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(catalogSchema) }}
      />
      <ServicesClient
        initialCity={defaultCity}
        initialCategories={initialCategories}
      />
    </>
  );
}
