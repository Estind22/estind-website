"use client";

import React, { useState, useEffect } from "react";
import { useLocation } from "@/components/LocationContext";
import apiClient from "@/lib/api";

// Import MUI Icons
import {
  Email as EmailIcon,
  Phone as PhoneIcon,
  LocationOn as LocationOnIcon,
  Business as BusinessIcon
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
    <div className="w-full bg-transparent text-slate-800">
      {/* 1. Framed Hero Banner */}
      <section className="bg-transparent">
        <div className="w-full px-4 sm:px-8 lg:px-12 pt-4 sm:pt-6 pb-8">
          <div
            className="relative bg-cover bg-center bg-no-repeat min-h-[32vh] sm:min-h-[38vh] flex items-center py-10 px-6 sm:px-12 lg:px-16 rounded-2xl sm:rounded-3xl shadow-xl overflow-hidden"
            style={{ backgroundImage: "url('/desktop.png')" }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-900/60 to-slate-900/25" />

            <div className="relative z-10 w-full max-w-2xl text-white text-left">
              <span className="inline-block text-xs font-bold uppercase tracking-widest text-blue-100 bg-[#0028b8]/75 border border-blue-300/30 px-3.5 py-1.5 rounded-full backdrop-blur-md">
                Connect With Us
              </span>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12] mt-4">
                Get In <span className="italic text-amber-300">Touch</span>
              </h1>
              <p className="mt-3 text-sm sm:text-base text-slate-200 max-w-xl leading-relaxed font-medium">
                Have questions about properties, site visits, or home services? Fill out the form and our team in {cityName} will get back to you shortly.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Form & Contact Info Section */}
      <section className="py-14 lg:py-18 bg-transparent">
        <div className="w-full lg:w-[85%] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">

            {/* Left Column: Office Details */}
            <div className="lg:col-span-5 space-y-6 text-left">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Contact Information</h2>
                <p className="text-slate-500 text-sm mt-1.5">
                  Reach out directly via phone or email, or visit our office in {cityName}.
                </p>
                <div className="relative border-t border-slate-200 mt-4">
                  <span className="absolute -top-[1.5px] left-0 w-9 h-[2.5px] bg-[#0028b8] rounded-full" />
                </div>
              </div>

              <div className="space-y-4">
                {/* Email Card */}
                <a
                  href={`mailto:${details?.email || "info@estind.com"}`}
                  className="flex items-start gap-4 p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs hover:shadow-md hover:border-blue-200 hover:-translate-y-0.5 transition-all duration-300 group"
                >
                  <div className="p-3 bg-blue-50 text-[#0028b8] group-hover:bg-[#0028b8] group-hover:text-white rounded-xl transition-colors shrink-0">
                    <EmailIcon />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">Send an Email</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Response within 24 hours</p>
                    <span className="text-[#0028b8] font-bold text-sm mt-1.5 block">
                      {details?.email || "info@estind.com"}
                    </span>
                  </div>
                </a>

                {/* Phone Card */}
                <a
                  href={`tel:${details?.phone || "+911204567890"}`}
                  className="flex items-start gap-4 p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs hover:shadow-md hover:border-blue-200 hover:-translate-y-0.5 transition-all duration-300 group"
                >
                  <div className="p-3 bg-blue-50 text-[#0028b8] group-hover:bg-[#0028b8] group-hover:text-white rounded-xl transition-colors shrink-0">
                    <PhoneIcon />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">Call Our Office</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Mon – Sat from 9am to 6pm</p>
                    <span className="text-[#0028b8] font-bold text-sm mt-1.5 block">
                      {details?.phone || "+91 120 4567890"}
                    </span>
                  </div>
                </a>

                {/* Legal Trade Name Card */}
                <div className="flex items-start gap-4 p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
                  <div className="p-3 bg-blue-50 text-[#0028b8] rounded-xl shrink-0">
                    <BusinessIcon />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">Legal Trade Name</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Registered parent entity</p>
                    <p className="text-slate-800 font-bold text-sm mt-1.5">
                      EcoVillage Management LLP (Parent)
                    </p>
                  </div>
                </div>

                {/* Address Card */}
                <div className="flex items-start gap-4 p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs">
                  <div className="p-3 bg-blue-50 text-[#0028b8] rounded-xl shrink-0">
                    <LocationOnIcon />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">Office Address</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Corporate office location</p>
                    <p className="text-slate-700 font-semibold text-sm mt-1.5 leading-relaxed">
                      {details?.address || `Sector 62, ${cityName}, Uttar Pradesh, 201301`}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Contact Form */}
            <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl sm:rounded-3xl p-7 sm:p-10 shadow-lg shadow-slate-200/50 text-left">
              <h3 className="text-xl font-extrabold text-slate-900 mb-6">Send Us a Message</h3>

              {status.success !== null && (
                <div
                  className={`p-4 rounded-xl mb-6 text-sm font-semibold border ${status.success
                    ? "bg-blue-50 border-blue-200 text-[#0028b8]"
                    : "bg-red-50 border-red-200 text-red-700"
                    }`}
                >
                  {status.message}
                </div>
              )}

              <form onSubmit={handleFormSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="e.g. Rahul Singh"
                      className="w-full px-4 py-3 bg-[#f8fafc] border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#0028b8] focus:ring-2 focus:ring-[#0028b8]/10 transition-all text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="e.g. rahulsingh@gmail.com"
                      className="w-full px-4 py-3 bg-[#f8fafc] border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#0028b8] focus:ring-2 focus:ring-[#0028b8]/10 transition-all text-sm text-slate-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="e.g. +91 98765 43210"
                      className="w-full px-4 py-3 bg-[#f8fafc] border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#0028b8] focus:ring-2 focus:ring-[#0028b8]/10 transition-all text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                      Subject
                    </label>
                    <input
                      type="text"
                      name="subject"
                      required
                      value={formData.subject}
                      onChange={handleInputChange}
                      placeholder="e.g. Site Visit Booking"
                      className="w-full px-4 py-3 bg-[#f8fafc] border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#0028b8] focus:ring-2 focus:ring-[#0028b8]/10 transition-all text-sm text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Message
                  </label>
                  <textarea
                    name="message"
                    required
                    rows="5"
                    value={formData.message}
                    onChange={handleInputChange}
                    placeholder="Tell us about your requirements, layout preference, or preferred visit date..."
                    className="w-full px-4 py-3 bg-[#f8fafc] border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#0028b8] focus:ring-2 focus:ring-[#0028b8]/10 transition-all text-sm text-slate-900 resize-none"
                  />
                </div>

                <div>
                  <button
                    type="submit"
                    disabled={status.submitting}
                    className="w-full py-3.5 bg-[#0028b8] hover:bg-[#001f8f] text-white font-bold rounded-xl transition-all duration-200 shadow-sm disabled:opacity-50 cursor-pointer"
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
