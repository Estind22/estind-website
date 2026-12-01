import Link from "next/link";

export const metadata = {
  title: "Page Not Found",
  robots: {
    index: false,
    follow: true,
  },
};

export default function NotFound() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center py-24 px-4 text-center bg-transparent">
      <span className="inline-flex items-center px-3 py-1 rounded-full bg-blue-50 text-[#0028b8] text-xs font-bold tracking-wider uppercase mb-4">
        404 • Not Found
      </span>
      <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
        We couldn&apos;t find that page
      </h1>
      <p className="text-sm sm:text-base text-slate-500 max-w-md mb-8">
        The property, project, service, or article you are looking for may have moved or is no longer available.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="px-6 py-2.5 rounded-full bg-[#0028b8] hover:bg-[#001f8f] text-white text-sm font-bold transition shadow-xs"
        >
          Go to Home
        </Link>
        <Link
          href="/sale/properties-for-sale-in-noida"
          className="px-6 py-2.5 rounded-full bg-white border border-slate-200 hover:border-[#0028b8] text-slate-700 hover:text-[#0028b8] text-sm font-bold transition"
        >
          Explore Properties
        </Link>
        <Link
          href="/services"
          className="px-6 py-2.5 rounded-full bg-white border border-slate-200 hover:border-[#0028b8] text-slate-700 hover:text-[#0028b8] text-sm font-bold transition"
        >
          Home Services
        </Link>
      </div>
    </div>
  );
}
