import React from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';
import styles from './blog.module.css';

function BlogData({ blog, hideHeader = false }) {
  return (
    <section className="w-full flex flex-col gap-6 p-6 sm:p-8">
      {!hideHeader && (
        <>
          {/* Blog Title */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-zinc-900 tracking-tight leading-tight">
            {blog.title}
          </h1>

          {/* Author and Date info */}
          <div className="flex items-center gap-4 text-xs md:text-sm text-zinc-400 pb-4 border-b border-zinc-100">
            <span className="font-semibold text-zinc-700">By {blog.author || "Admin"}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-zinc-200" />
            <span>
              {new Date(blog.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </span>
          </div>
        </>
      )}

      {/* Featured Cover Image — only show if header is shown (no hero banner) */}
      {!hideHeader && (
        <div className="w-full relative h-[250px] sm:h-[400px] md:h-[500px] overflow-hidden rounded-2xl bg-zinc-50 border border-zinc-100">
          <img
            className="w-full h-full object-cover"
            src={blog.image || "https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1200&q=80"}
            alt={blog.title || 'Blog Cover Image'}
          />
        </div>
      )}

      {/* Rich Content Markdown body */}
      <div className={`px-0 py-2 rounded-md ${styles.postStyle}`}>
        <ReactMarkdown
          rehypePlugins={[rehypeRaw]}
          remarkPlugins={[remarkGfm]}
        >
          {blog.content}
        </ReactMarkdown>
      </div>
    </section>
  );
}

export default BlogData;

