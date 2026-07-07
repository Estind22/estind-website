import BlogCard from "./BlogCard";

export default function BlogList({ blogs }) {
  return (
    <div className="space-y-8">
      {blogs.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-zinc-800 rounded-2xl bg-[#0b0f19]/30">
          <p className="text-zinc-500 text-sm">No blogs found...</p>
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
