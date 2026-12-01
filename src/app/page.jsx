import React from "react";
import { API_ROUTES } from "@/lib/api";
import { HOME_FAQS } from "@/data/seoContent";
import {
  DEFAULT_OG_IMAGE,
  fetchServerJson,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo";
import HomeClient from "./HomeClient";

export const revalidate = 60;

export const metadata = {
  title: {
    absolute: "Estind | Buy & Rent Verified Properties, Projects & Home Services",
  },
  description:
    "Explore verified flats, builder floors, villas, plots, new residential projects, trusted home services, and property legal support across Noida & NCR on Estind.",
  keywords: [
    "Estind",
    "flats for sale in Noida",
    "2 BHK flats in Noida",
    "flats for rent in Gurgaon",
    "builder floors in Noida",
    "home services Noida",
    "property legal support",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Estind | Buy & Rent Verified Properties, Projects & Home Services",
    description:
      "Find verified residential properties, builder projects, local home care services, and legal documentation on Estind.",
    url: SITE_URL,
    siteName: SITE_NAME,
    type: "website",
    images: [{ url: DEFAULT_OG_IMAGE, alt: "Estind Real Estate & Home Services" }],
  },
};

export default async function Home() {
  const citiesPayload = await fetchServerJson(`${API_ROUTES.CITIES}?active=true`, {
    revalidate: 60,
  });
  const cities = Array.isArray(citiesPayload?.cities) ? citiesPayload.cities : [];
  const defaultCity =
    cities.find((c) => c.slug === "noida") || cities[0] || null;

  let initialGroups = [];
  if (defaultCity?._id) {
    const groupsPayload = await fetchServerJson(
      `${API_ROUTES.GROUPS}?city=${defaultCity._id}&active=true&limit=100`,
      { revalidate: 60 }
    );
    initialGroups = Array.isArray(groupsPayload?.groups)
      ? groupsPayload.groups
      : Array.isArray(groupsPayload)
      ? groupsPayload
      : [];
  }

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: HOME_FAQS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <HomeClient
        initialCity={defaultCity}
        initialCities={cities}
        initialGroups={initialGroups}
      />
    </>
  );
}
