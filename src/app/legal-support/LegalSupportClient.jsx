"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useAuth } from "@/components/AuthContext";
import { useLocation } from "@/components/LocationContext";
import apiClient, { API_ROUTES } from "@/lib/api";
import { LEGAL_FAQS } from "@/data/seoContent";
import LegalEnquiryModal from "./components/LegalEnquiryModal";

import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import DescriptionIcon from "@mui/icons-material/Description";
import HomeWorkIcon from "@mui/icons-material/HomeWork";
import HandshakeIcon from "@mui/icons-material/Handshake";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import ShieldIcon from "@mui/icons-material/Shield";
import GavelIcon from "@mui/icons-material/Gavel";
import WorkspacePremiumIcon from "@mui/icons-material/WorkspacePremium";
import CloudDownloadIcon from "@mui/icons-material/CloudDownload";

const LEGAL_SERVICES = [
  {
    slug: "rent-lease-agreement",
    title: "Rent & Lease Agreements",
    ctaLabel: "Request Rent Agreement",
    image: "/legal/service-rent-agreement.jpg",
    description:
      "Clear, legally valid 11-month residential rent agreements and commercial lease deeds tailored for landlords and tenants.",
    highlights: [
      "Lock-in period, notice terms & rent escalation clauses",
      "Security deposit & furnishing terms clearly covered",
      "Final PDF uploaded straight to your profile",
    ],
    PrimaryIcon: DescriptionIcon,
    SecondaryIcon: HomeWorkIcon,
    accentGradient: "from-blue-500/15 to-sky-400/10",
    primaryPosClass: "-top-10 -left-8 -rotate-12 text-blue-200/80",
    secondaryPosClass: "-bottom-10 -right-7 rotate-12 text-slate-300/80",
    primarySize: 74,
    secondarySize: 62,
  },
  {
    slug: "sale-deed-drafting",
    title: "Sale Deed & Agreement to Sell",
    ctaLabel: "Request Sale Deed Support",
    image: "/legal/service-sale-deed.jpg",
    description:
      "Watertight Agreements to Sell and Sale Deeds covering payment schedules, handover terms, and buyer-seller protection.",
    highlights: [
      "Token & payment milestone protection",
      "Clear title warranty & possession commitments",
      "Registration-ready legal drafting",
    ],
    PrimaryIcon: HandshakeIcon,
    SecondaryIcon: AccountBalanceIcon,
    accentGradient: "from-amber-400/15 to-blue-500/10",
    primaryPosClass: "-top-11 right-8 rotate-6 text-amber-200/85",
    secondaryPosClass: "top-1/2 -translate-y-1/2 -left-10 -rotate-6 text-blue-200/75",
    primarySize: 76,
    secondarySize: 60,
  },
  {
    slug: "property-title-verification",
    title: "Property Title & Legal Verification",
    ctaLabel: "Verify Property Title",
    image: "/legal/service-title-check.jpg",
    description:
      "Complete verification of ownership history, builder allotment papers, and RERA records before you commit your booking amount.",
    highlights: [
      "Ownership chain & past transfer review",
      "Builder-buyer agreement & RERA check",
      "Clear legal report delivered online",
    ],
    PrimaryIcon: VerifiedUserIcon,
    SecondaryIcon: ShieldIcon,
    accentGradient: "from-emerald-400/15 to-blue-500/10",
    primaryPosClass: "-bottom-10 left-10 -rotate-12 text-emerald-200/85",
    secondaryPosClass: "-top-8 -right-8 rotate-12 text-slate-300/75",
    primarySize: 70,
    secondarySize: 64,
  },
  {
    slug: "poa-gift-noc-drafting",
    title: "Power of Attorney, Gift Deed & NOC",
    ctaLabel: "Request Deed Drafting",
    image: "/legal/service-poa-gift.jpg",
    description:
      "Custom drafting for General or Special Power of Attorney, family Gift Deeds, Relinquishment Deeds, and Society or Bank NOCs.",
    highlights: [
      "NRI & outstation GPA / SPA drafting",
      "Family transfer & relinquishment deeds",
      "Society, authority & bank-ready formats",
    ],
    PrimaryIcon: GavelIcon,
    SecondaryIcon: WorkspacePremiumIcon,
    accentGradient: "from-indigo-500/15 to-sky-400/10",
    primaryPosClass: "-top-9 -right-6 -rotate-12 text-indigo-200/85",
    secondaryPosClass: "-bottom-11 left-1/4 rotate-6 text-blue-200/80",
    primarySize: 72,
    secondarySize: 64,
  },
];

const WORKFLOW_STEPS = [
  {
    step: "1",
    title: "Submit Enquiry",
    desc: "Pick a service, login via OTP, and share basic details — no online payment.",
    Icon: DescriptionIcon,
  },
  {
    step: "2",
    title: "Team Connects & Drafts",
    desc: "Our legal team calls to confirm clauses and prepares your document.",
    Icon: GavelIcon,
  },
  {
    step: "3",
    title: "Download PDF",
    desc: "Download your completed document anytime directly from your profile.",
    Icon: CloudDownloadIcon,
  },
];

const floatPrimary = {
  animate: {
    y: [0, -10, 0],
    rotate: [0, 3, 0],
    transition: {
      duration: 4.5,
      repeat: Infinity,
      ease: "easeInOut",
    },
  },
};

const floatSecondary = {
  animate: {
    y: [0, 10, 0],
    rotate: [0, -3, 0],
    transition: {
      duration: 5.2,
      repeat: Infinity,
      ease: "easeInOut",
    },
  },
};

export default function LegalSupportClient({ initialServiceEnabled = true }) {
  const router = useRouter();
  const { customer, setShowLoginModal } = useAuth();
  const { selectedCity } = useLocation();

  const [serviceEnabled, setServiceEnabled] = useState(initialServiceEnabled);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [pendingService, setPendingService] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    let mounted = true;
    const fetchToggleStatus = async () => {
      try {
        const res = await apiClient.get(
          API_ROUTES.SETTING_BY_KEY("legal_support_enabled")
        );
        const val = res.data?.data?.value;
        if (mounted && typeof val === "boolean") {
          setServiceEnabled(val);
          if (val === false) {
            router.replace("/");
          }
        }
      } catch (err) {
        console.error("Failed to fetch legal_support_enabled:", err);
      }
    };
    fetchToggleStatus();
    return () => {
      mounted = false;
    };
  }, [router]);

  useEffect(() => {
    if (customer && pendingService && serviceEnabled) {
      setSelectedService(pendingService);
      setModalOpen(true);
      setPendingService(null);
    }
  }, [customer, pendingService, serviceEnabled]);

  const handleRequestClick = (service = LEGAL_SERVICES[0]) => {
    if (!serviceEnabled) return;
    if (!customer) {
      setPendingService(service);
      setShowLoginModal(true);
      return;
    }
    setSelectedService(service);
    setModalOpen(true);
  };

  const cityName = selectedCity?.name || "Noida & NCR";

  if (!serviceEnabled) {
    return (
      <div className="min-h-[60vh] w-full flex flex-col items-center justify-center bg-white px-4 text-center">
        <div className="w-9 h-9 rounded-full border-3 border-blue-100 border-t-[#0028b8] animate-spin mb-3" />
        <p className="text-sm font-semibold text-slate-500">Redirecting to home...</p>
      </div>
    );
  }

  return (
    <div className="w-full bg-transparent text-slate-900 overflow-x-hidden">
      {/* 1. HOME-STYLE FRAMED HERO BANNER */}
      <section className="bg-transparent">
        <div className="w-full px-4 sm:px-8 lg:px-12 pt-4 sm:pt-6 pb-8">
          <div
            className="relative z-20 bg-cover bg-center bg-no-repeat min-h-[50vh] sm:min-h-[58vh] flex items-center py-12 px-6 sm:px-12 lg:px-16 rounded-2xl sm:rounded-3xl shadow-xl overflow-hidden"
            style={{ backgroundImage: "url('/legal/hero-legal.jpg')" }}
          >
            <div className="absolute inset-0 rounded-2xl sm:rounded-3xl bg-gradient-to-r from-slate-950/90 via-slate-900/65 to-slate-900/20" />

            <motion.div
              variants={floatPrimary}
              animate="animate"
              className="pointer-events-none select-none hidden lg:block absolute top-10 right-16 text-white/15"
            >
              <GavelIcon sx={{ fontSize: 64 }} />
            </motion.div>
            <motion.div
              variants={floatSecondary}
              animate="animate"
              className="pointer-events-none select-none hidden lg:block absolute bottom-10 right-36 text-blue-200/15"
            >
              <VerifiedUserIcon sx={{ fontSize: 52 }} />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="relative z-10 w-full max-w-3xl text-white"
            >
              <span className="inline-block text-xs font-bold uppercase tracking-widest text-blue-100 bg-[#0028b8]/70 border border-blue-300/30 px-3.5 py-1.5 rounded-full backdrop-blur-md">
                ESTIND LEGAL • {cityName.toUpperCase()}
              </span>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mt-5 leading-[1.12]">
                Property Legal{" "}
                <span className="italic text-amber-300">Support</span>
              </h1>

              <p className="mt-3.5 text-sm sm:text-base text-slate-200 max-w-xl leading-relaxed font-medium">
                Rent agreements, sale deeds, and title verification — requested
                online with zero upfront payment and delivered straight to your
                profile.
              </p>

              <div className="mt-7">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleRequestClick(LEGAL_SERVICES[0])}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full text-sm font-bold bg-[#0028b8] hover:bg-[#001f8f] text-white shadow-lg shadow-blue-950/30 transition cursor-pointer"
                >
                  <span>Request Legal Support</span>
                  <ArrowForwardIcon sx={{ fontSize: 18 }} />
                </motion.button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. 4 ALTERNATING SERVICE SECTIONS */}
      {LEGAL_SERVICES.map((srv, idx) => {
        const isEven = idx % 2 === 1;
        const { PrimaryIcon, SecondaryIcon } = srv;

        return (
          <section
            id={srv.slug}
            key={srv.slug}
            className={`relative py-16 lg:py-24 border-b border-slate-200/50 scroll-mt-20 ${
              isEven ? "bg-white/65 backdrop-blur-xs" : "bg-transparent"
            }`}
          >
            <div className="w-full lg:w-[85%] mx-auto px-4 sm:px-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
                <motion.div
                  initial={{ opacity: 0, x: isEven ? -36 : 36 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.65, ease: "easeOut" }}
                  className={`lg:col-span-6 relative ${
                    isEven ? "lg:order-1" : "lg:order-2"
                  }`}
                >
                  <div
                    className={`pointer-events-none absolute -inset-3 rounded-[36px] bg-gradient-to-tr ${srv.accentGradient} blur-2xl opacity-75`}
                  />

                  <div className="relative">
                    <motion.div
                      variants={floatPrimary}
                      animate="animate"
                      className={`pointer-events-none select-none hidden sm:block absolute z-0 ${srv.primaryPosClass}`}
                    >
                      <PrimaryIcon sx={{ fontSize: srv.primarySize }} />
                    </motion.div>

                    <motion.div
                      variants={floatSecondary}
                      animate="animate"
                      className={`pointer-events-none select-none hidden sm:block absolute z-0 ${srv.secondaryPosClass}`}
                    >
                      <SecondaryIcon sx={{ fontSize: srv.secondarySize }} />
                    </motion.div>

                    <motion.div
                      whileHover={{ y: -4 }}
                      transition={{ duration: 0.3 }}
                      className="relative z-10 overflow-hidden rounded-[26px] shadow-xl shadow-slate-900/10"
                    >
                      <img
                        src={srv.image}
                        alt={srv.title}
                        className="w-full h-[260px] sm:h-[360px] object-cover transition-transform duration-700 hover:scale-105"
                      />
                    </motion.div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 26 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.55, delay: 0.1, ease: "easeOut" }}
                  className={`lg:col-span-6 space-y-5 ${
                    isEven ? "lg:order-2" : "lg:order-1"
                  }`}
                >
                  <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                    {srv.title}
                  </h2>

                  <p className="text-slate-600 text-base leading-relaxed">
                    {srv.description}
                  </p>

                  <ul className="space-y-3 pt-1">
                    {srv.highlights.map((item, hIdx) => (
                      <motion.li
                        key={item}
                        initial={{ opacity: 0, x: -12 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.35, delay: 0.15 + hIdx * 0.08 }}
                        className="flex items-center gap-3 text-sm font-medium text-slate-700"
                      >
                        <CheckCircleIcon
                          sx={{ fontSize: 18 }}
                          className="text-emerald-600 shrink-0"
                        />
                        <span>{item}</span>
                      </motion.li>
                    ))}
                  </ul>

                  <div className="pt-3">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => handleRequestClick(srv)}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold bg-[#0028b8] hover:bg-[#001f8f] text-white shadow-sm transition cursor-pointer"
                    >
                      <span>{srv.ctaLabel}</span>
                      <ArrowForwardIcon sx={{ fontSize: 16 }} />
                    </motion.button>
                  </div>
                </motion.div>
              </div>
            </div>
          </section>
        );
      })}

      {/* 3. 3-STEP WORKFLOW */}
      <section className="py-20 lg:py-28 bg-gradient-to-b from-[#06133a] via-[#081a4b] to-[#050f2e] text-white relative overflow-hidden">
        <div className="pointer-events-none absolute -top-32 left-1/4 w-96 h-96 rounded-full bg-[#0028b8]/35 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 right-1/5 w-80 h-80 rounded-full bg-amber-400/10 blur-3xl" />

        <div className="relative w-full lg:w-[85%] mx-auto px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-2xl mx-auto mb-16 space-y-3"
          >
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
              How It <span className="italic text-amber-300">Works</span>
            </h2>
            <p className="text-sm sm:text-base text-blue-100/75 font-medium">
              Zero paperwork confusion — request online, collaborate with our
              legal desk, and download your finalized PDF.
            </p>
          </motion.div>

          <div className="relative">
            <div className="hidden md:block absolute top-11 left-[16%] right-[16%] h-[2px] bg-gradient-to-r from-blue-400/20 via-amber-300/60 to-emerald-400/30" />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-7 lg:gap-9 relative z-10">
              {WORKFLOW_STEPS.map(({ step, title, desc, Icon }, idx) => (
                <motion.div
                  key={step}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  whileHover={{ y: -6 }}
                  transition={{ duration: 0.45, delay: idx * 0.12 }}
                  className="group relative rounded-3xl bg-white/[0.04] hover:bg-white/[0.08] backdrop-blur-md border border-white/10 hover:border-amber-300/40 p-7 sm:p-8 shadow-2xl shadow-black/20 transition-colors overflow-hidden"
                >
                  <span className="pointer-events-none select-none absolute -top-2 right-5 text-7xl font-black text-white/[0.05] group-hover:text-amber-300/[0.08] transition-colors">
                    0{step}
                  </span>

                  <div className="relative inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-[#0028b8] to-blue-600 text-amber-300 shadow-lg shadow-blue-950/50 border border-blue-300/25 mb-6 group-hover:scale-105 transition-transform">
                    <Icon fontSize="medium" />
                    <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-amber-300 text-[#06133a] text-xs font-black flex items-center justify-center shadow">
                      {step}
                    </span>
                  </div>

                  <h3 className="text-xl font-extrabold text-white mb-2.5 group-hover:text-amber-200 transition-colors">
                    {title}
                  </h3>
                  <p className="text-sm text-blue-100/75 leading-relaxed">
                    {desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.25 }}
            className="mt-14 text-center"
          >
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleRequestClick(LEGAL_SERVICES[0])}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full text-sm font-bold bg-amber-300 hover:bg-amber-200 text-[#06133a] shadow-lg shadow-black/25 transition cursor-pointer"
            >
              <span>Get Started Now</span>
              <ArrowForwardIcon sx={{ fontSize: 18 }} />
            </motion.button>
          </motion.div>
        </div>
      </section>

      {/* 4. FAQ SECTION */}
      <section className="py-20 lg:py-26 bg-transparent">
        <div className="w-full lg:w-[85%] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-4 space-y-4 lg:sticky lg:top-28"
            >
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Frequently Asked{" "}
                <span className="text-[#0028b8]">Questions</span>
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Quick clarity on timelines, custom drafting, and how your legal
                documents are delivered.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => handleRequestClick(LEGAL_SERVICES[0])}
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#0028b8] hover:text-[#001f8f] transition cursor-pointer group"
                >
                  <span>Have another question? Ask our team</span>
                  <ArrowForwardIcon
                    sx={{ fontSize: 16 }}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </button>
              </div>
            </motion.div>

            <div className="lg:col-span-8 space-y-3.5">
              {LEGAL_FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <motion.div
                    key={faq.q}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: idx * 0.06 }}
                    className={`rounded-2xl border transition-colors duration-300 ${
                      isOpen
                        ? "bg-white border-blue-200 shadow-md shadow-blue-950/5"
                        : "bg-white/70 border-slate-200/80 hover:border-slate-300"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-6 py-5 flex items-center justify-between text-left gap-4 cursor-pointer"
                    >
                      <span
                        className={`text-base sm:text-[17px] font-bold transition-colors duration-200 ${
                          isOpen ? "text-[#0028b8]" : "text-slate-900"
                        }`}
                      >
                        {faq.q}
                      </span>
                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
                          isOpen
                            ? "bg-[#0028b8] text-white rotate-180"
                            : "bg-slate-100 text-slate-500"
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
                        <p className="px-6 pb-5 text-sm sm:text-[15px] text-slate-600 leading-relaxed border-t border-slate-100 pt-3.5">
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

      <LegalEnquiryModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        initialService={selectedService}
        services={LEGAL_SERVICES}
        customer={customer}
        defaultCity={selectedCity?.name || ""}
      />
    </div>
  );
}
