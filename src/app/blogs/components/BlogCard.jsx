// app/blogs/components/BlogCard.jsx
import Link from 'next/link';

export default function BlogCard({ blog }) {
  // Use a default luxury villa rendering placeholder if blog.image is missing
  const coverImage = blog.image || "https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=800&q=80";

  return (
    <article className="bg-white rounded-xl overflow-hidden border border-zinc-200 hover:border-zinc-300 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex flex-col h-full">
      <Link href={`/blogs/${blog.slug}`} className="flex flex-col h-full">
        {/* Cover image container */}
        <div className="relative h-48 w-full overflow-hidden bg-zinc-100 shrink-0">
          <img
            src={coverImage}
            alt={blog.title || "Blog cover image"}
            className="object-cover w-full h-full hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        </div>

        {/* Content Details */}
        <div className="p-5 flex-1 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-zinc-900 mb-2 line-clamp-2 transition-colors leading-snug">
              {blog.title}
            </h2>
            <p className="text-zinc-600 text-xs md:text-sm line-clamp-3 mb-4 leading-relaxed">
              {blog.excerpt || "Read this article written by our design and development experts at Estind."}
            </p>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-zinc-100 text-[11px] text-zinc-500">
            <span className="font-semibold text-zinc-700">{blog.author || "Admin"}</span>
            <span>
              {new Date(blog.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
              })}
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
