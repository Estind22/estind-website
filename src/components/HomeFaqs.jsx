"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { HOME_FAQS } from "@/data/seoContent";

export default function HomeFaqs() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="py-16 lg:py-22 bg-transparent">
      <div className="w-full px-4 sm:px-8 lg:px-12">
        <div className="max-w-[1360px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Sticky Intro */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-4 space-y-4 lg:sticky lg:top-28"
          >
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#0028b8]">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              <span>Got Questions?</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Frequently Asked{" "}
              <span className="italic text-[#0028b8]">Questions</span>
            </h2>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Everything you need to know about buying, renting, posting
              properties, home services, and legal support on Estind.
            </p>

            <div className="pt-2">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0028b8] hover:bg-[#001f8f] text-white text-xs sm:text-sm font-bold shadow-sm transition group"
              >
                <span>Need help? Contact Us</span>
                <ArrowForwardIcon
                  sx={{ fontSize: 16 }}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
            </div>
          </motion.div>

          {/* Right Smooth Accordion */}
          <div className="lg:col-span-8 space-y-3">
            {HOME_FAQS.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <motion.div
                  key={faq.q}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.35, delay: Math.min(idx * 0.04, 0.25) }}
                  className={`rounded-2xl border transition-colors duration-300 ${
                    isOpen
                      ? "bg-white border-blue-200 shadow-md shadow-blue-950/5"
                      : "bg-white/75 backdrop-blur-sm border-slate-200/80 hover:border-slate-300"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-5 sm:px-6 py-4.5 flex items-center justify-between text-left gap-4 cursor-pointer"
                  >
                    <span
                      className={`text-sm sm:text-base font-bold transition-colors duration-200 ${
                        isOpen ? "text-[#0028b8]" : "text-slate-900"
                      }`}
                    >
                      {faq.q}
                    </span>
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
                        isOpen
                          ? "bg-[#0028b8] text-white rotate-180"
                          : "bg-white text-slate-500 border border-slate-200"
                      }`}
                    >
                      <ExpandMoreIcon fontSize="small" />
                    </span>
                  </button>

                  <motion.div
                    initial={false}
                    animate={{
                      gridTemplateRows: isOpen ? "1fr" : "0fr",
                      opacity: isOpen ? 1 : 0,
                    }}
                    transition={{
                      gridTemplateRows: {
                        duration: 0.36,
                        ease: [0.22, 1, 0.36, 1],
                      },
                      opacity: { duration: 0.24, ease: "easeOut" },
                    }}
                    style={{ display: "grid" }}
                  >
                    <div className="overflow-hidden">
                      <p className="px-5 sm:px-6 pb-5 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3.5">
                        {faq.a}
                      </p>
                    </div>
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
