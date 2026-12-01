import React, { Suspense } from "react";
import { notFound, permanentRedirect } from "next/navigation";
import SearchPageLayout from "@/components/SearchPageLayout";
import {
  buildSearchSchemas,
  generateSearchMetadata,
  resolveSearchPageData,
} from "@/lib/searchServer";

export const revalidate = 60;

export async function generateMetadata({ params, searchParams }) {
  return generateSearchMetadata({
    mode: "Rent",
    paramsPromise: params,
    searchParamsPromise: searchParams,
  });
}

export default async function RentPropertiesSearchPage({
  params: paramsPromise,
  searchParams: searchParamsPromise,
}) {
  const [{ slug }, resolvedSearchParams] = await Promise.all([
    paramsPromise,
    searchParamsPromise,
  ]);

  const data = await resolveSearchPageData({
    mode: "Rent",
    slug,
    searchParams: resolvedSearchParams,
  });

  if (!data) {
    notFound();
  }

  if (data.matchedViaAlias) {
    permanentRedirect(data.canonicalPath);
  }

  const { collectionSchema, breadcrumbSchema } = buildSearchSchemas(data);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Suspense
        fallback={
          <div className="flex flex-col items-center justify-center min-h-[60vh]">
            <div className="w-10 h-10 border-4 border-zinc-200 border-t-black rounded-full animate-spin" />
            <p className="text-zinc-400 font-medium text-xs mt-3">
              Loading rent search engine...
            </p>
          </div>
        }
      >
        <SearchPageLayout
          mode="Rent"
          initialCity={data.city}
          initialLocalities={data.allLocalities}
          initialMatchedLocality={data.matchedLocality}
          initialSlugFilters={data.slugFilters}
          initialProperties={data.properties}
          initialIsFallback={data.isFallback}
          seoHeading={data.seoCopy}
        />
      </Suspense>
    </>
  );
}
