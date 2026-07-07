import Link from "next/link";

export default function LatestBlogsSidebar({ latestBlogs = [] }) {
  if (!latestBlogs || latestBlogs.length === 0) return null;

  return (
    <aside className="flex flex-col gap-4">
      <h3 className="text-sm font-bold text-zinc-500 uppercase tracking-widest mb-1">
        Latest Articles
      </h3>

      <div className="flex flex-col gap-3">
        {latestBlogs.map((blog) => {
          const coverImage =
            blog.image ||
            "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=600&q=80";

          return (
            <Link
              key={blog._id}
              href={`/blogs/${blog.slug}`}
              className="group flex gap-3 p-3 rounded-xl bg-white border border-zinc-200 hover:border-zinc-300 hover:shadow-sm transition-all duration-200"
            >
              {/* Thumbnail */}
              <div className="shrink-0 w-20 h-20 rounded-lg overflow-hidden bg-zinc-100">
                <img
                  src={coverImage}
                  alt={blog.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
              </div>

              {/* Text */}
              <div className="flex flex-col justify-between py-0.5 min-w-0">
                <h4 className="text-sm font-semibold text-zinc-800 group-hover:text-emerald-600 line-clamp-2 leading-snug transition-colors">
                  {blog.title}
                </h4>
                <p className="text-[11px] text-zinc-400 mt-1">
                  {new Date(blog.createdAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Link back to all blogs */}
      <Link
        href="/blogs"
        className="mt-2 text-center text-xs font-semibold text-emerald-600 hover:text-emerald-700 border border-emerald-200 hover:border-emerald-400 rounded-full py-2 px-4 bg-white transition-all"
      >
        View All Blogs →
      </Link>
    </aside>
  );
}
