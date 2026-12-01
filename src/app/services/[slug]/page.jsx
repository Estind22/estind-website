import React from "react";
import { notFound } from "next/navigation";
import { API_ROUTES } from "@/lib/api";
import {
  absoluteUrl,
  buildServiceSubcategoryPath,
  DEFAULT_OG_IMAGE,
  fetchServerJson,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo";
import SubcategoryServicesClient from "./SubcategoryServicesClient";

export const revalidate = 60;

function parseServiceRouteSlug(rawSlug = "") {
  const clean = decodeURIComponent(rawSlug || "");
  const lastInIndex = clean.lastIndexOf("-in-");
  if (lastInIndex === -1) {
    return { subcategorySlug: "", citySlug: "" };
  }
  return {
    subcategorySlug: clean.substring(0, lastInIndex),
    citySlug: clean.substring(lastInIndex + 4),
  };
}

async function resolveServicePageData(rawSlug) {
  const { subcategorySlug, citySlug } = parseServiceRouteSlug(rawSlug);
  if (!subcategorySlug || !citySlug) return null;

  const [city, subcategory] = await Promise.all([
    fetchServerJson(API_ROUTES.CITY_BY_SLUG(citySlug), { revalidate: 60 }),
    fetchServerJson(API_ROUTES.SERVICE_SUBCATEGORY_BY_SLUG(subcategorySlug), { revalidate: 60 }),
  ]);

  if (!city || !subcategory) return null;

  const servicesPayload = await fetchServerJson(
    `${API_ROUTES.SERVICES}?active=true&subcategory=${subcategory._id}&city=${city._id}`,
    { revalidate: 60 }
  );
  const services = Array.isArray(servicesPayload?.services) ? servicesPayload.services : [];

  return { city, subcategory, services };
}

export async function generateMetadata({ params: paramsPromise }) {
  const { slug } = await paramsPromise;
  const resolved = await resolveServicePageData(slug);

  if (!resolved) {
    return {
      title: "Service Not Found",
      robots: { index: false, follow: true },
    };
  }

  const { city, subcategory, services } = resolved;
  const canonicalPath = buildServiceSubcategoryPath(subcategory.slug, city.slug);
  const canonicalUrl = absoluteUrl(canonicalPath);

  const prices = services
    .map((s) => Number(s.resolvedPrice))
    .filter((n) => !Number.isNaN(n) && n > 0);
  const minPrice = prices.length > 0 ? Math.min(...prices) : null;

  const title = `${subcategory.name} Services in ${city.name} | Verified Professionals`;
  const description = `Book trusted ${subcategory.name.toLowerCase()} experts in ${city.name}. ${
    services.length > 0
      ? `${services.length} transparent packages${minPrice ? ` starting from ₹${minPrice.toLocaleString("en-IN")}` : ""}. `
      : ""
  }Background-verified pros and standardized quality on Estind.`;

  const heroImage = subcategory.image || DEFAULT_OG_IMAGE;

  return {
    title,
    description,
    keywords: [
      `${subcategory.name} in ${city.name}`,
      `${subcategory.name} services ${city.name}`,
      `home services in ${city.name}`,
      subcategory.name,
      city.name,
      "Estind Services",
    ],
    alternates: { canonical: canonicalPath },
    robots:
      subcategory.active !== false && city.active !== false
        ? { index: true, follow: true }
        : { index: false, follow: false },
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      type: "website",
      images: [{ url: heroImage, alt: `${subcategory.name} in ${city.name}` }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [heroImage],
    },
  };
}

export default async function SubcategoryServicesPage({ params: paramsPromise }) {
  const { slug } = await paramsPromise;
  const resolved = await resolveServicePageData(slug);

  if (!resolved) {
    notFound();
  }

  const { city, subcategory, services } = resolved;
  const pageUrl = absoluteUrl(buildServiceSubcategoryPath(subcategory.slug, city.slug));

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `${subcategory.name} in ${city.name}`,
    serviceType: subcategory.name,
    url: pageUrl,
    image: subcategory.image || DEFAULT_OG_IMAGE,
    provider: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
    areaServed: {
      "@type": "City",
      name: city.name,
    },
    hasOfferCatalog:
      services.length > 0
        ? {
            "@type": "OfferCatalog",
            name: `${subcategory.name} Packages in ${city.name}`,
            itemListElement: services.map((svc) => ({
              "@type": "Offer",
              price: svc.resolvedPrice,
              priceCurrency: "INR",
              itemOffered: {
                "@type": "Service",
                name: svc.name,
                description: svc.details || undefined,
              },
            })),
          }
        : undefined,
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Services", item: absoluteUrl("/services") },
      {
        "@type": "ListItem",
        position: 3,
        name: `${subcategory.name} in ${city.name}`,
        item: pageUrl,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <SubcategoryServicesClient
        initialCity={city}
        initialSubcategory={subcategory}
        initialServices={services}
      />
    </>
  );
}
