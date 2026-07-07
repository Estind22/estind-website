export default function PolicyLoading() {
  return (
    <div className="w-full animate-pulse">
      <div className="w-full py-16 sm:py-24 bg-zinc-900">
        <div className="max-w-4xl mx-auto px-4 text-center flex flex-col items-center gap-4">
          <div className="h-3 w-32 bg-zinc-700 rounded" />
          <div className="h-10 w-1/2 bg-zinc-700 rounded-lg" />
          <div className="h-3 w-40 bg-zinc-800 rounded mt-2" />
        </div>
      </div>
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-8 sm:p-12 space-y-5">
          <div className="h-6 bg-zinc-200 rounded w-1/3" />
          <div className="space-y-3"><div className="h-4 bg-zinc-100 rounded w-full" /><div className="h-4 bg-zinc-100 rounded w-11/12" /><div className="h-4 bg-zinc-100 rounded w-10/12" /></div>
          <div className="h-6 bg-zinc-200 rounded w-2/5 mt-4" />
          <div className="space-y-3"><div className="h-4 bg-zinc-100 rounded w-full" /><div className="h-4 bg-zinc-100 rounded w-9/12" /><div className="h-4 bg-zinc-100 rounded w-full" /></div>
          <div className="h-6 bg-zinc-200 rounded w-1/3 mt-4" />
          <div className="space-y-3"><div className="h-4 bg-zinc-100 rounded w-full" /><div className="h-4 bg-zinc-100 rounded w-8/12" /><div className="h-4 bg-zinc-100 rounded w-11/12" /></div>
        </div>
        <div className="mt-8 flex flex-wrap gap-3 justify-center">
          {Array.from({ length: 3 }).map((_, i) => (<div key={i} className="h-8 w-28 bg-zinc-200 rounded-full" />))}
        </div>
      </div>
    </div>
  );
}
