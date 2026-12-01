import {
  absoluteUrl,
  buildCitySearchPath,
  buildProjectPath,
  buildPropertyPath,
  fetchServerJson,
} from "@/lib/seo";
import { API_ROUTES } from "@/lib/api";

export const revalidate = 300;

const STATIC_ROUTES = [
  { path: "/", changeFrequency: "daily", priority: 1.0 },
  { path: "/services", changeFrequency: "weekly", priority: 0.9 },
  { path: "/legal-support", changeFrequency: "weekly", priority: 0.85 },
  { path: "/blogs", changeFrequency: "daily", priority: 0.8 },
  { path: "/post-property", changeFrequency: "monthly", priority: 0.7 },
  { path: "/about", changeFrequency: "monthly", priority: 0.5 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.5 },
  { path: "/privacy-policy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/terms-and-conditions", changeFrequency: "yearly", priority: 0.3 },
  { path: "/refund-policy", changeFrequency: "yearly", priority: 0.3 },
];

export default async function sitemap() {
  const now = new Date();
  const entries = STATIC_ROUTES.map((route) => ({
    url: absoluteUrl(route.path),
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const data = await fetchServerJson(API_ROUTES.SITEMAP_DATA, {
    revalidate: 300,
  });

  if (!data) {
    return entries;
  }

  const cities = Array.isArray(data.cities) ? data.cities : [];
  const properties = Array.isArray(data.properties) ? data.properties : [];
  const projects = Array.isArray(data.projects) ? data.projects : [];
  const serviceRoutes = Array.isArray(data.serviceRoutes) ? data.serviceRoutes : [];
  const searchRoutes = Array.isArray(data.searchRoutes) ? data.searchRoutes : [];
  const blogs = Array.isArray(data.blogs) ? data.blogs : [];

  for (const city of cities) {
    const lastMod = city.updatedAt ? new Date(city.updatedAt) : now;
    entries.push(
      {
        url: absoluteUrl(buildCitySearchPath("Sale", city.slug)),
        lastModified: lastMod,
        changeFrequency: "daily",
        priority: 0.9,
      },
      {
        url: absoluteUrl(buildCitySearchPath("Rent", city.slug)),
        lastModified: lastMod,
        changeFrequency: "daily",
        priority: 0.9,
      }
    );
  }

  for (const sr of searchRoutes) {
    entries.push({
      url: absoluteUrl(sr.path),
      lastModified: sr.updatedAt ? new Date(sr.updatedAt) : now,
      changeFrequency: "daily",
      priority: 0.88,
    });
  }

  for (const prop of properties) {
    entries.push({
      url: absoluteUrl(buildPropertyPath(prop)),
      lastModified: prop.updatedAt ? new Date(prop.updatedAt) : now,
      changeFrequency: "daily",
      priority: 0.85,
    });
  }

  for (const project of projects) {
    entries.push({
      url: absoluteUrl(buildProjectPath(project)),
      lastModified: project.updatedAt ? new Date(project.updatedAt) : now,
      changeFrequency: "weekly",
      priority: 0.85,
    });
  }

  for (const svc of serviceRoutes) {
    entries.push({
      url: absoluteUrl(`/services/${svc.slug}`),
      lastModified: svc.updatedAt ? new Date(svc.updatedAt) : now,
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  for (const blog of blogs) {
    entries.push({
      url: absoluteUrl(`/blogs/${blog.slug}`),
      lastModified: blog.updatedAt ? new Date(blog.updatedAt) : now,
      changeFrequency: "weekly",
      priority: 0.75,
    });
  }

  return entries;
}
