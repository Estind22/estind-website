import BlogCard from "./BlogCard";

export default function BlogList({ blogs }) {
  return (
    <div className="space-y-8">
      {blogs.length === 0 ? (
        <div className="text-center py-20 border border-slate-200/80 rounded-2xl bg-white/85 backdrop-blur-xs">
          <p className="text-slate-500 text-sm font-medium">No blogs found right now.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {blogs.map((blog) => (
            <BlogCard key={blog._id} blog={blog} />
          ))}
        </div>
      )}
    </div>
  );
}
