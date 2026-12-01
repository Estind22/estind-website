const PROPERTY_TYPE_MATCHERS = [
  { pattern: /(?:^|-)builder-floors?(?:-|$)/, propertyType: "Builder Floor", sectorType: "Residential", pluralLabel: "Builder Floors" },
  { pattern: /(?:^|-)independent-houses?(?:-|$)/, propertyType: "Independent House", sectorType: "Residential", pluralLabel: "Independent Houses" },
  { pattern: /(?:^|-)houses?(?:-|$)/, propertyType: "Independent House", sectorType: "Residential", pluralLabel: "Houses" },
  { pattern: /(?:^|-)penthouses?(?:-|$)/, propertyType: "Penthouse", sectorType: "Residential", pluralLabel: "Penthouses" },
  { pattern: /(?:^|-)villas?(?:-|$)/, propertyType: "Villa", sectorType: "Residential", pluralLabel: "Villas" },
  { pattern: /(?:^|-)industrial-plots?(?:-|$)/, propertyType: "Industrial Plot", sectorType: "Commercial", pluralLabel: "Industrial Plots" },
  { pattern: /(?:^|-)plots?(?:-|$)/, propertyType: "Plot", sectorType: "Residential", pluralLabel: "Plots" },
  { pattern: /(?:^|-)office-spaces?(?:-|$)/, propertyType: "Office Space", sectorType: "Commercial", pluralLabel: "Office Spaces" },
  { pattern: /(?:^|-)offices?(?:-|$)/, propertyType: "Office Space", sectorType: "Commercial", pluralLabel: "Office Spaces" },
  { pattern: /(?:^|-)coworking-spaces?(?:-|$)/, propertyType: "Coworking Space", sectorType: "Commercial", pluralLabel: "Coworking Spaces" },
  { pattern: /(?:^|-)coworking(?:-|$)/, propertyType: "Coworking Space", sectorType: "Commercial", pluralLabel: "Coworking Spaces" },
  { pattern: /(?:^|-)warehouses?(?:-|$)/, propertyType: "Warehouse", sectorType: "Commercial", pluralLabel: "Warehouses" },
  { pattern: /(?:^|-)showrooms?(?:-|$)/, propertyType: "Showroom", sectorType: "Commercial", pluralLabel: "Showrooms" },
  { pattern: /(?:^|-)shops?(?:-|$)/, propertyType: "Shop", sectorType: "Commercial", pluralLabel: "Shops" },
  { pattern: /(?:^|-)lands?(?:-|$)/, propertyType: "Land", sectorType: "Commercial", pluralLabel: "Land" },
  { pattern: /(?:^|-)pg(?:-|$)/, propertyType: "PG", sectorType: "Residential", pluralLabel: "PG Accommodations" },
  { pattern: /(?:^|-)(?:flats?|apartments?)(?:-|$)/, propertyType: "Apartment", sectorType: "Residential", pluralLabel: "Flats & Apartments" },
];

function slugifyToken(str = "") {
  return String(str)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-");
}

function getPropertyNounSlug(propertyType, sectorType) {
  if (propertyType === "Apartment") return "flats";
  if (propertyType) return slugifyToken(propertyType);
  if (sectorType === "Commercial") return "commercial-properties";
  return "properties";
}

function getDisplayTypeLabel(propertyType, sectorType) {
  if (propertyType === "Apartment") return "Flats";
  if (propertyType) {
    const matched = PROPERTY_TYPE_MATCHERS.find((m) => m.propertyType === propertyType);
    return matched ? matched.pluralLabel : propertyType;
  }
  if (sectorType === "Commercial") return "Commercial Properties";
  return "Properties";
}

export function buildProgrammaticSearchPath({
  mode = "Sale",
  citySlug = "noida",
  localitySlug = "",
  bhk = "",
  propertyType = "",
  sectorType = "Residential",
}) {
  const modeSlug = String(mode).toLowerCase() === "rent" ? "rent" : "sale";
  const cleanBhk = bhk ? `${String(bhk).replace(/[^0-9]/g, "")}-bhk-` : "";
  const noun = getPropertyNounSlug(propertyType, sectorType);
  const locationPart = localitySlug ? `${localitySlug}-${citySlug}` : citySlug;
  return `/${modeSlug}/${cleanBhk}${noun}-for-${modeSlug}-in-${locationPart}`;
}

export function parseSearchSlug({
  slug = "",
  mode = "Sale",
  cities = [],
  localitiesForCityResolver = null,
}) {
  const cleanSlug = decodeURIComponent(String(slug || "")).toLowerCase().trim();
  if (!cleanSlug) return null;

  const inIdx = cleanSlug.lastIndexOf("-in-");
  if (inIdx === -1) return null;

  const prefix = cleanSlug.slice(0, inIdx);
  const locationPart = cleanSlug.slice(inIdx + 4);
  if (!locationPart) return null;

  // Match primary city slugs first (longest first), then alternateNames aliases (excluding slugs claimed by another primary city)
  const primarySlugSet = new Set(
    cities.map((c) => c?.slug?.toLowerCase()).filter(Boolean)
  );

  const primaryCandidates = cities
    .filter((c) => Boolean(c?.slug))
    .map((c) => ({ city: c, token: c.slug.toLowerCase(), isAlias: false }))
    .sort((a, b) => b.token.length - a.token.length);

  const aliasCandidates = [];
  for (const city of cities) {
    const alts = Array.isArray(city?.alternateNames) ? city.alternateNames : [];
    for (const alt of alts) {
      const token = slugifyToken(alt);
      if (!token || token === city.slug?.toLowerCase() || primarySlugSet.has(token)) {
        continue;
      }
      aliasCandidates.push({ city, token, isAlias: true });
    }
  }
  aliasCandidates.sort((a, b) => b.token.length - a.token.length);

  let matchedCity = null;
  let rawLocalitySlug = "";
  let matchedViaAlias = false;

  for (const candidate of [...primaryCandidates, ...aliasCandidates]) {
    if (locationPart === candidate.token) {
      matchedCity = candidate.city;
      rawLocalitySlug = "";
      matchedViaAlias = candidate.isAlias;
      break;
    }

    if (locationPart.endsWith(`-${candidate.token}`)) {
      matchedCity = candidate.city;
      rawLocalitySlug = locationPart
        .slice(0, -(candidate.token.length + 1))
        .replace(/-in$/, "");
      matchedViaAlias = candidate.isAlias;
      break;
    }
  }

  if (!matchedCity) {
    return null;
  }

  // Extract BHK, propertyType, sectorType from prefix
  let bhk = "";
  const bhkMatch = prefix.match(/^(\d+)-?bhk(?:-|$)/);
  if (bhkMatch) {
    bhk = bhkMatch[1];
  }

  let sectorType = prefix.includes("commercial") ? "Commercial" : "Residential";
  let propertyType = "";

  for (const matcher of PROPERTY_TYPE_MATCHERS) {
    if (matcher.pattern.test(prefix)) {
      propertyType = matcher.propertyType;
      sectorType = matcher.sectorType;
      break;
    }
  }

  return {
    mode: String(mode).toLowerCase() === "rent" ? "Rent" : "Sale",
    city: matchedCity,
    matchedViaAlias,
    rawLocalitySlug,
    locality: null,
    bhk,
    propertyType,
    sectorType,
    resolveLocality: async (fetchLocalitiesFn) => {
      if (!rawLocalitySlug) return { localities: [], matchedLocality: null };
      const localities = await (localitiesForCityResolver
        ? localitiesForCityResolver(matchedCity._id)
        : fetchLocalitiesFn(matchedCity._id));
      const found =
        (localities || []).find(
          (loc) => loc?.slug?.toLowerCase() === rawLocalitySlug
        ) || null;
      return { localities: localities || [], matchedLocality: found };
    },
  };
}

export function buildSearchSeoCopy({
  mode = "Sale",
  cityName = "Noida",
  cityAlternateNames = [],
  localityName = "",
  bhk = "",
  propertyType = "",
  sectorType = "Residential",
  totalCount = 0,
}) {
  const isRent = String(mode).toLowerCase() === "rent";
  const actionLabel = isRent ? "for Rent" : "for Sale";
  const typeLabel = getDisplayTypeLabel(propertyType, sectorType);
  const bhkPrefix = bhk ? `${bhk} BHK ` : "";
  const placeLabel = localityName ? `${localityName}, ${cityName}` : cityName;

  const uniqueAliases = (cityAlternateNames || [])
    .map((a) => String(a || "").trim())
    .filter((a) => {
      const low = a.toLowerCase();
      return (
        low &&
        low !== cityName.toLowerCase() &&
        low !== "newdelhi" &&
        low !== "greater noida"
      );
    })
    .map((a) => a.replace(/\b\w/g, (ch) => ch.toUpperCase()));

  const aliasText =
    !localityName && uniqueAliases.length > 0 ? ` (${uniqueAliases[0]})` : "";

  const headingText = `${bhkPrefix}${typeLabel} ${actionLabel} in`;
  const title = `${bhkPrefix}${typeLabel} ${actionLabel} in ${placeLabel} | Verified Listings`;
  const countSnippet =
    totalCount > 0
      ? `Browse ${totalCount} verified ${totalCount === 1 ? "listing" : "listings"}. `
      : "";
  const description = `Find ${bhkPrefix.toLowerCase()}${typeLabel.toLowerCase()} ${actionLabel.toLowerCase()} in ${placeLabel}${aliasText}. ${countSnippet}Compare floor size, photos, transparent prices, and schedule site visits on Estind.`;

  return {
    headingText,
    placeLabel,
    title,
    description,
    typeLabel,
    actionLabel,
  };
}
