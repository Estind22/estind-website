"use client";

import React, { useState, useEffect } from "react";
import { useLocation } from "@/components/LocationContext";
import apiClient from "@/lib/api";

// Import MUI Icons
import {
  Email as EmailIcon,
  Phone as PhoneIcon,
  LocationOn as LocationOnIcon
} from "@mui/icons-material";

export default function ContactPage() {
  const { selectedCity } = useLocation();
  const cityName = selectedCity?.name || "Noida";
  const [details, setDetails] = useState(null);

  useEffect(() => {
    const fetchContactDetails = async () => {
      try {
        const res = await apiClient.get("/company-details");
        setDetails(res.data?.data || null);
      } catch (err) {
        console.error("Failed to load company details for contact page", err);
      }
    };
    fetchContactDetails();
  }, []);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: ""
  });

  const [status, setStatus] = useState({
    submitting: false,
    success: null,
    message: ""
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setStatus({ submitting: true, success: null, message: "" });

    const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
    const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
    const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;

    if (!serviceId || !templateId || !publicKey || serviceId === "your_service_id") {
      // Offline fallback simulator
      setTimeout(() => {
        setStatus({
          submitting: false,
          success: true,
          message: "Form submitted successfully! (Simulator Mode: Please add your EmailJS environment variables to fully send the email)."
        });
        setFormData({ name: "", email: "", phone: "", subject: "", message: "" });
      }, 1500);
      return;
    }

    try {
      const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          service_id: serviceId,
          template_id: templateId,
          user_id: publicKey,
          template_params: {
            from_name: formData.name,
            from_email: formData.email,
            from_phone: formData.phone,
            subject: formData.subject,
            message: formData.message,
            to_email: details?.email || "theestind@gmail.com"
          }
        })
      });

      if (response.ok) {
        setStatus({
          submitting: false,
          success: true,
          message: "Thank you for getting in touch! We have received your inquiry and will contact you shortly."
        });
        setFormData({ name: "", email: "", phone: "", subject: "", message: "" });
      } else {
        const errorText = await response.text();
        console.error("EmailJS sending failure details:", errorText);
        setStatus({
          submitting: false,
          success: false,
          message: `Failed to send message: ${errorText || "Please check your configuration credentials."}`
        });
      }
    } catch (error) {
      console.error("EmailJS network error:", error);
      setStatus({
        submitting: false,
        success: false,
        message: "An unexpected network error occurred. Please try again later."
      });
    }
  };

  return (
    <div className="w-full bg-[#fcfcfc] text-zinc-800 font-sans">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden py-16 lg:py-20 bg-gradient-to-b from-zinc-900 to-zinc-950 text-white">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider text-emerald-400 bg-emerald-400/10 border border-emerald-400/20">
            CONNECT WITH US
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight mt-4">
            Get In <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-amber-300">Touch</span>
          </h1>
          <p className="mt-4 text-base sm:text-lg text-zinc-300 max-w-xl mx-auto leading-relaxed">
            Have questions about our sustainable residences or booking a visit? Fill out the form, and our regional experts in {cityName} will get back to you.
          </p>
        </div>
      </section>

      {/* 2. Form Section with Interactive Background */}
      <section className="py-20 relative overflow-hidden bg-slate-50/50">
        {/* Dot pattern background */}
        <div className="absolute inset-0 bg-[#f9fafb] bg-[radial-gradient(#e2e8f0_1.5px,transparent_1.5px)] [background-size:20px_20px] pointer-events-none" />

        {/* Soft glowing interactive vector shapes */}
        <div className="absolute -top-20 left-1/3 w-[450px] h-[450px] bg-emerald-400/5 rounded-full blur-3xl pointer-events-none animate-pulse duration-[6000ms]" />
        <div className="absolute -bottom-20 right-1/4 w-[400px] h-[400px] bg-amber-400/5 rounded-full blur-3xl pointer-events-none animate-pulse duration-[8000ms]" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">

            {/* Left Column: Office Details */}
            <div className="lg:col-span-5 space-y-8 text-left">
              <div>
                <h2 className="text-2xl font-extrabold text-zinc-900 tracking-tight">Contact Information</h2>
                <p className="text-zinc-500 text-sm mt-2">
                  Reach out directly via phone or email, or drop by our showroom model gallery in Uttar Pradesh.
                </p>
              </div>

              <div className="space-y-6">
                {/* Email Card */}
                <div className="flex items-start gap-4 p-5 bg-white/70 backdrop-blur-md border border-zinc-200/80 rounded-2xl shadow-sm hover:shadow-md hover:border-emerald-500/40 hover:-translate-y-0.5 transition-all duration-300">
                  <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                    <EmailIcon />
                  </div>
                  <div>
                    <h4 className="font-bold text-zinc-900 text-sm">Send an Email</h4>
                    <p className="text-xs text-zinc-500 mt-0.5">Response within 24 hours</p>
                    <a href={`mailto:${details?.email || "info@estind.com"}`} className="text-emerald-600 hover:text-emerald-700 font-bold text-sm mt-1.5 block">
                      {details?.email || "info@estind.com"}
                    </a>
                  </div>
                </div>

                {/* Phone Card */}
                <div className="flex items-start gap-4 p-5 bg-white/70 backdrop-blur-md border border-zinc-200/80 rounded-2xl shadow-sm hover:shadow-md hover:border-amber-500/40 hover:-translate-y-0.5 transition-all duration-300">
                  <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
                    <PhoneIcon />
                  </div>
                  <div>
                    <h4 className="font-bold text-zinc-900 text-sm">Call Our Office</h4>
                    <p className="text-xs text-zinc-500 mt-0.5">Mon - Sat from 9am to 6pm</p>
                    <a href={`tel:${details?.phone || "+911204567890"}`} className="text-amber-600 hover:text-amber-700 font-bold text-sm mt-1.5 block">
                      {details?.phone || "+91 120 4567890"}
                    </a>
                  </div>
                </div>

                {/* Address Card */}
                <div className="flex items-start gap-4 p-5 bg-white/70 backdrop-blur-md border border-zinc-200/80 rounded-2xl shadow-sm hover:shadow-md hover:border-indigo-500/40 hover:-translate-y-0.5 transition-all duration-300">
                  <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                    <LocationOnIcon />
                  </div>
                  <div>
                    <h4 className="font-bold text-zinc-900 text-sm">Showroom & Gallery</h4>
                    <p className="text-xs text-zinc-500 mt-0.5">Corporate office location</p>
                    <p className="text-zinc-700 font-semibold text-sm mt-1.5 leading-relaxed">
                      {details?.address || `Sector 62, ${cityName}, Uttar Pradesh, 201301`}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Contact Form */}
            <div className="lg:col-span-7 bg-white/80 backdrop-blur-md border border-zinc-200/80 rounded-3xl p-8 lg:p-10 shadow-xl text-left hover:border-emerald-500/20 hover:shadow-emerald-500/5 transition-all duration-500 relative group">
              {/* Inner glowing card accent */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none group-hover:bg-emerald-500/10 transition-colors" />

              <h3 className="text-xl font-bold text-zinc-900 mb-6 relative z-10">Send Us a Message</h3>

              {status.success !== null && (
                <div
                  className={`p-4 rounded-xl mb-6 text-sm font-semibold border relative z-10 ${status.success
                    ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                    : "bg-red-50 border-red-200 text-red-700"
                    }`}
                >
                  {status.message}
                </div>
              )}

              <form onSubmit={handleFormSubmit} className="space-y-6 relative z-10">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="e.g. Rahul Singh"
                      className="w-full px-4 py-3 bg-zinc-50/50 border border-zinc-200 rounded-xl focus:bg-white focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 transition-all text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="e.g. rahulsingh@gmail.com"
                      className="w-full px-4 py-3 bg-zinc-50/50 border border-zinc-200 rounded-xl focus:bg-white focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 transition-all text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="e.g. +91 98765 43210"
                      className="w-full px-4 py-3 bg-zinc-50/50 border border-zinc-200 rounded-xl focus:bg-white focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 transition-all text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2">
                      Subject
                    </label>
                    <input
                      type="text"
                      name="subject"
                      required
                      value={formData.subject}
                      onChange={handleInputChange}
                      placeholder="e.g. Site Visit Booking"
                      className="w-full px-4 py-3 bg-zinc-50/50 border border-zinc-200 rounded-xl focus:bg-white focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 transition-all text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2">
                    Message
                  </label>
                  <textarea
                    name="message"
                    required
                    rows="5"
                    value={formData.message}
                    onChange={handleInputChange}
                    placeholder="Tell us about your requirements, layout preference, or preferred visit date..."
                    className="w-full px-4 py-3 bg-zinc-50/50 border border-zinc-200 rounded-xl focus:bg-white focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 transition-all text-sm resize-none"
                  />
                </div>

                <div>
                  <button
                    type="submit"
                    disabled={status.submitting}
                    className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white font-bold rounded-xl transition-all duration-200 shadow-md hover:shadow-emerald-500/20 disabled:opacity-50"
                  >
                    {status.submitting ? (
                      <span className="flex items-center justify-center gap-2">
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                        Sending Message...
                      </span>
                    ) : (
                      "Send Message"
                    )}
                  </button>
                </div>
              </form>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
}
