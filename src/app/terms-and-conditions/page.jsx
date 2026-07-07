import React from "react";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import remarkGfm from "remark-gfm";
import Link from "next/link";
import styles from "../blogs/components/blog.module.css";
import apiClient, { API_ROUTES } from "@/lib/api";

async function getPolicy() {
  try {
    const res = await apiClient.get(API_ROUTES.POLICY_BY_SLUG("terms-and-conditions"));
    return res.data?.data || null;
  } catch (err) {
    console.error("Failed to load terms via axios", err);
    return null;
  }
}

export const metadata = {
  title: "Terms & Conditions | Estind",
  description:
    "Read the Terms and Conditions of Estind to understand the rules, responsibilities, and legal agreements for using our services.",
  alternates: { canonical: "https://www.estind.com/terms-and-conditions" },
};

export default async function TermsAndConditionsPage() {
  const policy = await getPolicy();

  const lastUpdated = policy?.lastUpdated || policy?.updatedAt;

  return (
    <div className="w-full">
      {/* Hero */}
      <div
        className="w-full py-16 sm:py-24"
        style={{ background: "radial-gradient(circle at center, #1e293b 0%, #030712 100%)" }}
      >
        <div className="max-w-4xl mx-auto px-4 text-center">
          <nav className="flex justify-center text-xs text-zinc-400 mb-4 gap-2 items-center">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <span>/</span>
            <span className="text-zinc-300">Terms & Conditions</span>
          </nav>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight">
            Terms & Conditions
          </h1>
          {lastUpdated && (
            <p className="mt-4 text-sm text-zinc-400">
              Last updated:{" "}
              <span className="text-zinc-300 font-medium">
                {new Date(lastUpdated).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </span>
            </p>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-8 sm:p-12">
          {policy ? (
            <div className={styles.postStyle}>
              <ReactMarkdown rehypePlugins={[rehypeRaw]} remarkPlugins={[remarkGfm]}>
                {policy.content}
              </ReactMarkdown>
            </div>
          ) : (
            <p className="text-zinc-500 text-center py-12">Unable to load policy content. Please try again later.</p>
          )}
        </div>

        {/* Quick links to other policies */}
        <div className="mt-8 flex flex-wrap gap-3 justify-center text-sm">
          <Link href="/privacy-policy" className="px-4 py-2 rounded-full bg-white border border-zinc-200 text-zinc-600 hover:border-zinc-400 hover:text-zinc-900 transition-all text-xs">Privacy Policy</Link>
          <Link href="/terms-and-conditions" className="px-4 py-2 rounded-full bg-zinc-800 text-white text-xs font-semibold">Terms & Conditions</Link>
          <Link href="/refund-policy" className="px-4 py-2 rounded-full bg-white border border-zinc-200 text-zinc-600 hover:border-zinc-400 hover:text-zinc-900 transition-all text-xs">Refund Policy</Link>
        </div>
      </div>
    </div>
  );
}
