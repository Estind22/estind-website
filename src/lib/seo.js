export const SITE_NAME = "Estind";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.estind.com"
).replace(/\/+$/, "");

export const BACKEND_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1"
).replace(/\/+$/, "");

export const DEFAULT_OG_IMAGE = `${SITE_URL}/hero_bg.png`;
export const SITE_LOGO = `${SITE_URL}/logo.png`;

export function absoluteUrl(path = "/") {
  if (!path) return SITE_URL;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return normalized === "/" ? SITE_URL : `${SITE_URL}${normalized}`;
}

export function buildPropertyPath(prop) {
  if (!prop?.slug) return "/";
  const listingSlug = (prop.listingType || "sale").toLowerCase();
  const locSlug = prop.locality?.slug || prop.localitySlug;
  const citySlug = prop.city?.slug || prop.citySlug;
  if (locSlug && citySlug) {
    return `/properties/${prop.slug}-for-${listingSlug}-in-${locSlug}-in-${citySlug}`;
  }
  return `/properties/${prop.slug}`;
}

export function buildProjectPath(project) {
  if (!project) return "/";
  return `/projects/${project.slug || project._id}`;
}

export function buildServiceSubcategoryPath(subSlug, citySlug) {
  return `/services/${subSlug}-in-${citySlug}`;
}

export function buildCitySearchPath(mode = "Sale", citySlug = "noida") {
  const modeSlug = String(mode).toLowerCase() === "rent" ? "rent" : "sale";
  return `/${modeSlug}/properties-for-${modeSlug}-in-${citySlug}`;
}

export function formatInrPrice(price, fallback = "Contact for Price") {
  if (!price) return fallback;
  const num = Number(price);
  if (Number.isNaN(num) || num <= 0) return fallback;
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)} Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(2)} L`;
  return `₹${num.toLocaleString("en-IN")}`;
}

export async function fetchServerJson(endpoint, { revalidate = 60 } = {}) {
  try {
    const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
    const res = await fetch(`${BACKEND_URL}${cleanEndpoint}`, {
      next: { revalidate },
    });
    if (!res.ok) return null;
    const payload = await res.json();
    return payload?.data ?? null;
  } catch {
    return null;
  }
}
