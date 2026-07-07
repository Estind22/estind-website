export default function BlogDetailLoading() {
  return (
    <div className="w-full animate-pulse">
      {/* Hero Banner Skeleton */}
      <div className="w-full h-64 sm:h-80 md:h-96 bg-zinc-300 relative">
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-400/60 via-transparent to-transparent" />
        {/* Text blocks at bottom */}
        <div className="absolute bottom-0 left-0 right-0 px-6 py-8 max-w-5xl mx-auto space-y-3">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2">
            <div className="h-3 w-10 bg-zinc-400 rounded" />
            <div className="h-3 w-2 bg-zinc-400 rounded" />
            <div className="h-3 w-12 bg-zinc-400 rounded" />
            <div className="h-3 w-2 bg-zinc-400 rounded" />
            <div className="h-3 w-32 bg-zinc-400 rounded" />
          </div>
          {/* Title */}
          <div className="h-8 w-2/3 bg-zinc-400 rounded-lg" />
          <div className="h-8 w-1/2 bg-zinc-400 rounded-lg" />
          {/* Author / Date */}
          <div className="flex items-center gap-3 mt-2">
            <div className="h-3 w-20 bg-zinc-400 rounded" />
            <div className="w-1 h-1 rounded-full bg-zinc-400" />
            <div className="h-3 w-28 bg-zinc-400 rounded" />
          </div>
        </div>
      </div>

      {/* Two-column layout skeleton */}
      <div className="max-w-6xl mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-8 items-start">

        {/* Left: Blog content skeleton */}
        <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-6 sm:p-8 space-y-5">
          {/* Paragraph lines */}
          <div className="space-y-3">
            <div className="h-5 bg-zinc-200 rounded w-full" />
            <div className="h-5 bg-zinc-200 rounded w-11/12" />
            <div className="h-5 bg-zinc-200 rounded w-10/12" />
          </div>

          {/* Sub heading */}
          <div className="h-7 bg-zinc-200 rounded w-1/3 mt-6" />

          <div className="space-y-3">
            <div className="h-5 bg-zinc-200 rounded w-full" />
            <div className="h-5 bg-zinc-200 rounded w-9/12" />
            <div className="h-5 bg-zinc-200 rounded w-10/12" />
            <div className="h-5 bg-zinc-200 rounded w-full" />
          </div>

          {/* Sub heading */}
          <div className="h-7 bg-zinc-200 rounded w-2/5 mt-6" />

          <div className="space-y-3">
            <div className="h-5 bg-zinc-200 rounded w-full" />
            <div className="h-5 bg-zinc-200 rounded w-8/12" />
            <div className="h-5 bg-zinc-200 rounded w-11/12" />
          </div>

          {/* Sub heading */}
          <div className="h-7 bg-zinc-200 rounded w-1/4 mt-6" />

          <div className="space-y-3">
            <div className="h-5 bg-zinc-200 rounded w-full" />
            <div className="h-5 bg-zinc-200 rounded w-10/12" />
            <div className="h-5 bg-zinc-200 rounded w-full" />
            <div className="h-5 bg-zinc-200 rounded w-7/12" />
          </div>

          {/* Sub heading */}
          <div className="h-7 bg-zinc-200 rounded w-1/3 mt-6" />

          <div className="space-y-3">
            <div className="h-5 bg-zinc-200 rounded w-full" />
            <div className="h-5 bg-zinc-200 rounded w-9/12" />
            <div className="h-5 bg-zinc-200 rounded w-11/12" />
            <div className="h-5 bg-zinc-200 rounded w-8/12" />
          </div>
        </div>

        {/* Right: Sidebar skeleton */}
        <div className="flex flex-col gap-4">
          {/* Header label */}
          <div className="h-4 w-28 bg-zinc-200 rounded" />

          {/* Latest blog cards */}
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="flex gap-3 p-3 rounded-xl bg-white border border-zinc-200"
            >
              {/* Thumbnail */}
              <div className="shrink-0 w-20 h-20 rounded-lg bg-zinc-200" />
              {/* Text */}
              <div className="flex flex-col justify-between py-0.5 flex-1 space-y-2">
                <div className="h-4 bg-zinc-200 rounded w-full" />
                <div className="h-4 bg-zinc-200 rounded w-3/4" />
                <div className="h-3 bg-zinc-100 rounded w-1/2 mt-1" />
              </div>
            </div>
          ))}

          {/* View all link */}
          <div className="h-8 bg-zinc-200 rounded-full w-full mt-1" />
        </div>
      </div>
    </div>
  );
}
