import React from "react";
import { notFound, permanentRedirect } from "next/navigation";
import { API_ROUTES } from "@/lib/api";
import {
  absoluteUrl,
  buildCitySearchPath,
  buildProjectPath,
  DEFAULT_OG_IMAGE,
  fetchServerJson,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo";
import ProjectDetailsClient from "./ProjectDetailsClient";

export const revalidate = 60;

async function getProject(slug) {
  return fetchServerJson(`/projects/${slug}`, { revalidate: 60 });
}

function buildProjectDescription(project) {
  const loc = [project.locality?.name, project.city?.name].filter(Boolean).join(", ");
  const configs = Array.isArray(project.configurations)
    ? project.configurations.map((c) => `${c.bhk} BHK`).filter(Boolean).join(", ")
    : "";
  const summary = [
    project.name,
    project.developer ? `by ${project.developer}` : null,
    loc ? `in ${loc}` : null,
    project.constructionStatus ? `(${project.constructionStatus})` : null,
    configs ? `— ${configs} units` : null,
  ]
    .filter(Boolean)
    .join(" ");

  const desc = project.description
    ? ` ${project.description.replace(/\s+/g, " ").trim()}`
    : ". Check floor configurations, available units, and details on Estind.";
  return `${summary}${desc}`.slice(0, 160);
}

export async function generateMetadata({ params: paramsPromise }) {
  const { slug } = await paramsPromise;
  const project = await getProject(slug);

  if (!project) {
    return {
      title: "Project Not Found",
      robots: { index: false, follow: true },
    };
  }

  const canonicalPath = buildProjectPath(project);
  const canonicalUrl = absoluteUrl(canonicalPath);
  const loc = [project.locality?.name, project.city?.name].filter(Boolean).join(", ");
  const title = `${project.name}${project.developer ? ` by ${project.developer}` : ""}${loc ? ` in ${loc}` : ""}`;
  const description = buildProjectDescription(project);
  const heroImage =
    Array.isArray(project.images) && project.images.length > 0
      ? project.images[0]
      : DEFAULT_OG_IMAGE;

  return {
    title,
    description,
    keywords: [
      project.name,
      project.developer,
      project.locality?.name,
      project.city?.name,
      project.constructionStatus,
      "Residential Project",
    ].filter(Boolean),
    alternates: { canonical: canonicalPath },
    robots: project.active !== false ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      type: "website",
      images: [{ url: heroImage, alt: project.name }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [heroImage],
    },
  };
}

export default async function ProjectDetailsPage({ params: paramsPromise }) {
  const { slug } = await paramsPromise;
  const project = await getProject(slug);

  if (!project) {
    notFound();
  }

  const canonicalPath = buildProjectPath(project);
  const expectedSlugParam = canonicalPath.replace(/^\/projects\//, "");
  if (project.slug && decodeURIComponent(slug) !== expectedSlugParam) {
    permanentRedirect(canonicalPath);
  }

  const cityId = project.city?._id || project.city;
  const localityId = project.locality?._id || project.locality;

  const [unitsPayload, cityPropsPayload] = await Promise.all([
    fetchServerJson(`${API_ROUTES.PROPERTIES}?project=${project._id}&active=true&limit=30`, {
      revalidate: 60,
    }),
    cityId
      ? fetchServerJson(`${API_ROUTES.PROPERTIES}?city=${cityId}&active=true&limit=20`, {
          revalidate: 60,
        })
      : Promise.resolve(null),
  ]);

  const projectUnits = Array.isArray(unitsPayload?.properties) ? unitsPayload.properties : [];
  const allCityProps = Array.isArray(cityPropsPayload?.properties) ? cityPropsPayload.properties : [];

  const relatedProperties = allCityProps
    .filter((p) => {
      const pProjId = typeof p.project === "object" ? p.project?._id : p.project;
      return pProjId !== project._id;
    })
    .sort((a, b) => {
      const aLoc = typeof a.locality === "object" ? a.locality?._id : a.locality;
      const bLoc = typeof b.locality === "object" ? b.locality?._id : b.locality;
      const aSameLoc = localityId && aLoc === localityId ? 1 : 0;
      const bSameLoc = localityId && bLoc === localityId ? 1 : 0;
      return bSameLoc - aSameLoc;
    })
    .slice(0, 5);

  const projectUrl = absoluteUrl(canonicalPath);
  const images =
    Array.isArray(project.images) && project.images.length > 0
      ? project.images
      : [DEFAULT_OG_IMAGE];

  const complexSchema = {
    "@context": "https://schema.org",
    "@type": "ApartmentComplex",
    name: project.name,
    description: buildProjectDescription(project),
    url: projectUrl,
    image: images,
    address: {
      "@type": "PostalAddress",
      streetAddress: project.locality?.name || undefined,
      addressLocality: project.locality?.name || project.city?.name || undefined,
      addressRegion: project.city?.name || undefined,
      addressCountry: "IN",
    },
    amenityFeature: Array.isArray(project.amenities)
      ? project.amenities.slice(0, 15).map((amenity) => ({
          "@type": "LocationFeatureSpecification",
          name: amenity,
          value: true,
        }))
      : undefined,
  };

  const breadcrumbItems = [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
  ];
  if (project.city?.slug) {
    breadcrumbItems.push({
      "@type": "ListItem",
      position: 2,
      name: `Projects in ${project.city.name}`,
      item: absoluteUrl(buildCitySearchPath("Sale", project.city.slug)),
    });
  }
  breadcrumbItems.push({
    "@type": "ListItem",
    position: breadcrumbItems.length + 1,
    name: project.name,
    item: projectUrl,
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(complexSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <ProjectDetailsClient
        initialProject={project}
        initialProjectUnits={projectUnits}
        initialRelatedProperties={relatedProperties}
      />
    </>
  );
}
