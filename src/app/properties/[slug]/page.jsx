import React from "react";
import { notFound, permanentRedirect } from "next/navigation";
import { API_ROUTES } from "@/lib/api";
import {
  absoluteUrl,
  buildCitySearchPath,
  buildPropertyPath,
  DEFAULT_OG_IMAGE,
  fetchServerJson,
  formatInrPrice,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo";
import PropertyDetailsClient from "./PropertyDetailsClient";

export const revalidate = 60;

async function getProperty(slug) {
  return fetchServerJson(API_ROUTES.PROPERTY_BY_SLUG(slug), { revalidate: 60 });
}

async function getRelated(propertyId) {
  if (!propertyId) return [];
  const data = await fetchServerJson(
    `${API_ROUTES.RELATED_PROPERTIES(propertyId)}?limit=5`,
    { revalidate: 60 }
  );
  return Array.isArray(data) ? data : [];
}

function buildPropertyDescription(property, priceLabel) {
  const specs = [
    property.bhk ? `${property.bhk} BHK` : null,
    property.propertyType || "Property",
    property.areaValue ? `${property.areaValue} ${property.areaUnit || "Sq-Ft"}` : null,
    property.furnishingStatus || null,
  ]
    .filter(Boolean)
    .join(" ");

  const loc = [property.locality?.name, property.city?.name].filter(Boolean).join(", ");
  const base = `${specs} for ${property.listingType || "Sale"}${loc ? ` in ${loc}` : ""} priced at ${priceLabel}.`;
  const excerpt = property.description
    ? ` ${property.description.replace(/\s+/g, " ").trim()}`
    : " Explore floor size, verified photos, and pre-book on Estind.";
  return `${base}${excerpt}`.slice(0, 160);
}

export async function generateMetadata({ params: paramsPromise }) {
  const { slug } = await paramsPromise;
  const property = await getProperty(slug);

  if (!property) {
    return {
      title: "Property Not Found",
      robots: { index: false, follow: true },
    };
  }

  const canonicalPath = buildPropertyPath(property);
  const canonicalUrl = absoluteUrl(canonicalPath);
  const priceLabel = formatInrPrice(property.price);
  const locationParts = [property.locality?.name, property.city?.name].filter(Boolean).join(", ");
  const listingWord = property.listingType === "Rent" ? "Rent" : "Sale";
  const priceWithSuffix =
    property.listingType === "Rent" && property.price ? `${priceLabel}/mo` : priceLabel;

  const title = `${property.title}${locationParts ? ` in ${locationParts}` : ""} for ${listingWord} (${priceWithSuffix})`;
  const description = buildPropertyDescription(property, priceWithSuffix);
  const heroImage =
    Array.isArray(property.images) && property.images.length > 0
      ? property.images[0]
      : DEFAULT_OG_IMAGE;

  const isIndexable = property.active !== false && property.status !== "Pending" && property.status !== "Rejected";

  return {
    title,
    description,
    keywords: [
      property.title,
      property.bhk ? `${property.bhk} BHK` : null,
      property.propertyType,
      property.locality?.name,
      property.city?.name,
      `${property.propertyType || "Property"} for ${listingWord} in ${property.city?.name || "Noida"}`,
    ].filter(Boolean),
    alternates: { canonical: canonicalPath },
    robots: isIndexable ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      type: "website",
      images: [{ url: heroImage, alt: property.title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [heroImage],
    },
  };
}

export default async function PropertyDetailsPage({ params: paramsPromise }) {
  const { slug } = await paramsPromise;
  const property = await getProperty(slug);

  if (!property) {
    notFound();
  }

  // Enforce single canonical SEO URL (e.g., redirect bare slug or _id to full -for-sale-in-locality-in-city slug)
  const canonicalPath = buildPropertyPath(property);
  const expectedSlugParam = canonicalPath.replace(/^\/properties\//, "");
  if (decodeURIComponent(slug) !== expectedSlugParam) {
    permanentRedirect(canonicalPath);
  }

  const relatedProperties = await getRelated(property._id);

  const propertyUrl = absoluteUrl(canonicalPath);
  const images =
    Array.isArray(property.images) && property.images.length > 0
      ? property.images
      : [DEFAULT_OG_IMAGE];

  const residenceType =
    property.propertyType === "Independent House" || property.propertyType === "Villa"
      ? "SingleFamilyResidence"
      : "Apartment";

  const listingSchema = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: property.title,
    description: buildPropertyDescription(
      property,
      formatInrPrice(property.price)
    ),
    url: propertyUrl,
    image: images,
    datePosted: property.createdAt,
    offers: property.price
      ? {
          "@type": "Offer",
          price: property.price,
          priceCurrency: "INR",
          availability:
            !property.bookingStatus || property.bookingStatus === "Available"
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
          url: propertyUrl,
        }
      : undefined,
    about: {
      "@type": residenceType,
      name: property.title,
      numberOfRooms: property.bhk || undefined,
      numberOfBathroomsTotal: property.bathrooms || undefined,
      floorSize: property.areaValue
        ? {
            "@type": "QuantitativeValue",
            value: property.areaValue,
            unitText: property.areaUnit || "Sq-Ft",
          }
        : undefined,
      address: {
        "@type": "PostalAddress",
        streetAddress: property.locality?.name || undefined,
        addressLocality: property.locality?.name || property.city?.name || undefined,
        addressRegion: property.city?.name || undefined,
        addressCountry: "IN",
      },
    },
  };

  const breadcrumbItems = [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
  ];
  if (property.city?.slug) {
    breadcrumbItems.push({
      "@type": "ListItem",
      position: 2,
      name: `Properties for ${property.listingType || "Sale"} in ${property.city.name}`,
      item: absoluteUrl(
        buildCitySearchPath(property.listingType || "Sale", property.city.slug)
      ),
    });
  }
  breadcrumbItems.push({
    "@type": "ListItem",
    position: breadcrumbItems.length + 1,
    name: property.title,
    item: propertyUrl,
  });

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbItems,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(listingSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <PropertyDetailsClient
        initialProperty={property}
        initialRelatedProperties={relatedProperties}
      />
    </>
  );
}
