// app/blogs/components/BlogCard.jsx
import Link from 'next/link';

export default function BlogCard({ blog }) {
  // Use a default luxury villa rendering placeholder if blog.image is missing
  const coverImage = blog.image || "https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=800&q=80";

  return (
    <article className="group bg-white rounded-2xl overflow-hidden border border-slate-200/80 hover:border-blue-200 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 flex flex-col h-full">
      <Link href={`/blogs/${blog.slug}`} className="flex flex-col h-full">
        {/* Cover image container */}
        <div className="relative h-48 w-full overflow-hidden bg-slate-100 shrink-0">
          <img
            src={coverImage}
            alt={blog.title || "Blog cover image"}
            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        </div>

        {/* Content Details */}
        <div className="p-5 flex-1 flex flex-col">
          <h2 className="text-lg font-bold text-slate-900 group-hover:text-[#0028b8] mb-2 line-clamp-2 transition-colors leading-snug">
            {blog.title}
          </h2>
          <p className="text-slate-600 text-xs md:text-sm line-clamp-3 leading-relaxed">
            {blog.excerpt || "Read this article written by our design and development experts at Estind."}
          </p>
        </div>
      </Link>
    </article>
  );
}
