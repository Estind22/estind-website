import { API_ROUTES } from "@/lib/api";
import {
  absoluteUrl,
  buildCitySearchPath,
  buildPropertyPath,
  DEFAULT_OG_IMAGE,
  fetchServerJson,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo";
import {
  buildProgrammaticSearchPath,
  buildSearchSeoCopy,
  parseSearchSlug,
} from "@/lib/searchSeo";

function hasExplicitQueryParams(searchParamsObj = {}) {
  return Object.keys(searchParamsObj).some((key) => {
    const val = searchParamsObj[key];
    return val !== undefined && val !== null && String(val).trim() !== "";
  });
}

export async function resolveSearchPageData({
  mode = "Sale",
  slug = "",
  searchParams = {},
}) {
  const citiesPayload = await fetchServerJson(`${API_ROUTES.CITIES}?active=true`, {
    revalidate: 120,
  });
  const cities = Array.isArray(citiesPayload?.cities) ? citiesPayload.cities : [];

  const parsed = parseSearchSlug({ slug, mode, cities });
  if (!parsed) {
    return null;
  }

  const localitiesPayload = await fetchServerJson(
    `/localities?city=${parsed.city._id}&active=true`,
    { revalidate: 120 }
  );
  const allLocalities = Array.isArray(localitiesPayload?.localities)
    ? localitiesPayload.localities
    : Array.isArray(localitiesPayload)
    ? localitiesPayload
    : [];

  let matchedLocality = null;
  if (parsed.rawLocalitySlug) {
    matchedLocality =
      allLocalities.find(
        (loc) => loc?.slug?.toLowerCase() === parsed.rawLocalitySlug
      ) || null;
    if (!matchedLocality) {
      return null;
    }
  }

  const hasQuery = hasExplicitQueryParams(searchParams);

  const effectiveSectorType = searchParams.sectorType || parsed.sectorType || "Residential";
  const effectivePropertyType = searchParams.propertyType || parsed.propertyType || "";
  const effectiveBhk = searchParams.bhk || parsed.bhk || "";
  const effectiveLocality =
    searchParams.locality || (matchedLocality ? matchedLocality._id : "");
  const minPrice = searchParams.minPrice || "";
  const maxPrice = searchParams.maxPrice || "";
  const furnishingStatus = searchParams.furnishingStatus || "";

  const query = new URLSearchParams({
    city: parsed.city._id,
    listingType: parsed.mode,
    active: "true",
    sectorType: effectiveSectorType,
    limit: "36",
  });
  if (effectiveLocality) query.set("locality", String(effectiveLocality));
  if (effectivePropertyType) query.set("propertyType", String(effectivePropertyType));
  if (effectiveBhk) query.set("bhk", String(effectiveBhk).replace(" BHK", ""));
  if (minPrice) query.set("minPrice", String(minPrice));
  if (maxPrice) query.set("maxPrice", String(maxPrice));
  if (furnishingStatus) query.set("furnishingStatus", String(furnishingStatus));

  const matchedPayload = await fetchServerJson(
    `${API_ROUTES.PROPERTIES}?${query.toString()}`,
    { revalidate: 60 }
  );
  let properties = Array.isArray(matchedPayload?.properties)
    ? matchedPayload.properties
    : [];
  let isFallback = false;

  if (properties.length === 0) {
    const modeFallback = await fetchServerJson(
      `${API_ROUTES.PROPERTIES}?city=${parsed.city._id}&listingType=${parsed.mode}&active=true&limit=36`,
      { revalidate: 60 }
    );
    properties = Array.isArray(modeFallback?.properties)
      ? modeFallback.properties
      : [];

    if (properties.length === 0) {
      const cityFallback = await fetchServerJson(
        `${API_ROUTES.PROPERTIES}?city=${parsed.city._id}&active=true&limit=36`,
        { revalidate: 60 }
      );
      properties = Array.isArray(cityFallback?.properties)
        ? cityFallback.properties
        : [];
    }
    isFallback = properties.length > 0;
  }

  const canonicalPath = buildProgrammaticSearchPath({
    mode: parsed.mode,
    citySlug: parsed.city.slug,
    localitySlug: matchedLocality?.slug || "",
    bhk: parsed.bhk,
    propertyType: parsed.propertyType,
    sectorType: parsed.sectorType,
  });

  const seoCopy = buildSearchSeoCopy({
    mode: parsed.mode,
    cityName: parsed.city.name,
    cityAlternateNames: parsed.city.alternateNames || [],
    localityName: matchedLocality?.name || "",
    bhk: parsed.bhk,
    propertyType: parsed.propertyType,
    sectorType: parsed.sectorType,
    totalCount: matchedPayload?.totalCount || properties.length,
  });

  return {
    mode: parsed.mode,
    city: parsed.city,
    matchedViaAlias: Boolean(parsed.matchedViaAlias),
    allLocalities,
    matchedLocality,
    slugFilters: {
      bhk: parsed.bhk,
      propertyType: parsed.propertyType,
      sectorType: parsed.sectorType,
    },
    properties,
    isFallback,
    canonicalPath,
    hasQuery,
    seoCopy,
  };
}

export async function generateSearchMetadata({
  mode = "Sale",
  paramsPromise,
  searchParamsPromise,
}) {
  const { slug } = await paramsPromise;
  const resolvedSearchParams = searchParamsPromise ? await searchParamsPromise : {};
  const data = await resolveSearchPageData({
    mode,
    slug,
    searchParams: resolvedSearchParams,
  });

  if (!data) {
    return {
      title: "Location Not Found",
      robots: { index: false, follow: true },
    };
  }

  const { seoCopy, canonicalPath, hasQuery, isFallback, city, matchedLocality, slugFilters } = data;
  const canonicalUrl = absoluteUrl(canonicalPath);
  const placeName = matchedLocality ? `${matchedLocality.name} ${city.name}` : city.name;

  // Index clean landing pages that actually have matching listings (avoid indexing filter query combos or fallback-only thin pages)
  const shouldIndex = !hasQuery && (!isFallback || canonicalPath === buildCitySearchPath(mode, city.slug));

  const cleanAliases = !matchedLocality && Array.isArray(city.alternateNames)
    ? city.alternateNames.filter((alt) => {
        const low = String(alt || "").trim().toLowerCase();
        return (
          low &&
          low !== city.name.toLowerCase() &&
          low !== "newdelhi" &&
          low !== "greater noida"
        );
      })
    : [];

  return {
    title: seoCopy.title,
    description: seoCopy.description,
    keywords: [
      `${seoCopy.headingText} ${placeName}`,
      `${slugFilters.bhk ? `${slugFilters.bhk} BHK ` : ""}flats ${seoCopy.actionLabel.toLowerCase()} in ${placeName}`,
      ...cleanAliases.map(
        (alt) =>
          `${slugFilters.bhk ? `${slugFilters.bhk} BHK ` : ""}${seoCopy.typeLabel} ${seoCopy.actionLabel.toLowerCase()} in ${alt}`
      ),
      `property ${seoCopy.actionLabel.toLowerCase()} in ${placeName}`,
      city.name,
      matchedLocality?.name,
      "Estind",
    ].filter(Boolean),
    alternates: { canonical: canonicalPath },
    robots: shouldIndex
      ? { index: true, follow: true }
      : { index: false, follow: true },
    openGraph: {
      title: `${seoCopy.title} | ${SITE_NAME}`,
      description: seoCopy.description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      type: "website",
      images: [{ url: city.image || DEFAULT_OG_IMAGE, alt: `${seoCopy.headingText} ${seoCopy.placeLabel}` }],
    },
    twitter: {
      card: "summary_large_image",
      title: seoCopy.title,
      description: seoCopy.description,
      images: [city.image || DEFAULT_OG_IMAGE],
    },
  };
}

export function buildSearchSchemas(data) {
  const pageUrl = absoluteUrl(data.canonicalPath);

  const itemListElements = (data.properties || []).slice(0, 20).map((prop, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: prop.title,
    url: absoluteUrl(buildPropertyPath(prop)),
  }));

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${data.seoCopy.headingText} ${data.seoCopy.placeLabel}`,
    description: data.seoCopy.description,
    url: pageUrl,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: data.properties.length,
      itemListElement: itemListElements,
    },
  };

  const breadcrumbItems = [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    {
      "@type": "ListItem",
      position: 2,
      name: `${data.mode} in ${data.city.name}`,
      item: absoluteUrl(buildCitySearchPath(data.mode, data.city.slug)),
    },
  ];
  if (data.matchedLocality || data.slugFilters.bhk || data.slugFilters.propertyType) {
    breadcrumbItems.push({
      "@type": "ListItem",
      position: 3,
      name: `${data.seoCopy.headingText} ${data.seoCopy.placeLabel}`,
      item: pageUrl,
    });
  }

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbItems,
  };

  return { collectionSchema, breadcrumbSchema };
}
