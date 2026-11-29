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
    <div className="w-full bg-gradient-to-br from-[#edf2fa] via-[#f1f5f9] to-[#e6eef9] min-h-screen">
      {/* Light Header Band */}
      <div className="w-full bg-white border-b border-slate-200/80 py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <nav className="flex justify-center text-xs text-slate-500 mb-4 gap-2 items-center font-medium">
            <Link href="/" className="hover:text-[#0028b8] transition-colors">Home</Link>
            <span>/</span>
            <span className="text-slate-900 font-semibold">Terms &amp; Conditions</span>
          </nav>
          <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#0028b8] bg-blue-50 px-3 py-1 rounded-full mb-3">
            Legal &amp; Policies
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
            Terms &amp; <span className="text-[#0028b8]">Conditions</span>
          </h1>
          {lastUpdated && (
            <p className="mt-4 text-sm text-slate-500">
              Last updated:{" "}
              <span className="text-slate-800 font-semibold">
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
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-xs p-8 sm:p-12">
          {policy ? (
            <div className={styles.postStyle}>
              <ReactMarkdown rehypePlugins={[rehypeRaw]} remarkPlugins={[remarkGfm]}>
                {policy.content}
              </ReactMarkdown>
            </div>
          ) : (
            <p className="text-slate-500 text-center py-12">Unable to load policy content. Please try again later.</p>
          )}
        </div>

        {/* Quick links to other policies */}
        <div className="mt-8 flex flex-wrap gap-3 justify-center text-sm">
          <Link href="/privacy-policy" className="px-4 py-2 rounded-full bg-white border border-slate-200 text-slate-600 hover:border-[#0028b8] hover:text-[#0028b8] transition-all text-xs font-semibold">Privacy Policy</Link>
          <Link href="/terms-and-conditions" className="px-4 py-2 rounded-full bg-[#0028b8] text-white text-xs font-bold shadow-xs">Terms &amp; Conditions</Link>
          <Link href="/refund-policy" className="px-4 py-2 rounded-full bg-white border border-slate-200 text-slate-600 hover:border-[#0028b8] hover:text-[#0028b8] transition-all text-xs font-semibold">Refund Policy</Link>
        </div>
      </div>
    </div>
  );
}
