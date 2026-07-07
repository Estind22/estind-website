"use client";

import React, { useState } from "react";
import apiClient from "@/lib/api";

export default function EnquiryModal({ open, onClose, propertyId, enquiryType = "Enquiry", onSuccess }) {
  const [urgency, setUrgency] = useState("Immediate");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await apiClient.post("/enquiries", {
        propertyId,
        urgency,
        enquiryType,
        notes
      });
      setSuccess(true);
      if (onSuccess) {
        onSuccess(res.data?.data || res.data);
      }
    } catch (err) {
      console.error("Failed to submit enquiry", err);
      setError(err?.response?.data?.message || "Failed to submit enquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setSuccess(false);
    setNotes("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4 animate-fadeIn">
      <div className="bg-white rounded-2xl p-6 sm:p-8 w-full max-w-md shadow-2xl border border-gray-100 transform transition-all scale-100 duration-300">
        
        {success ? (
          /* Success Screen View */
          <div className="text-center py-6">
            <div className="w-16 h-16 bg-green-50 border border-green-200 text-[#0d5c46] rounded-full flex items-center justify-center mx-auto mb-4 text-3xl font-bold">
              ✓
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Request Submitted!</h3>
            <p className="text-gray-500 text-sm leading-relaxed mb-6 px-4">
              Thank you! Your details have been recorded. Our property manager will reach out to you shortly.
            </p>
            <button
              onClick={handleClose}
              className="w-full py-3 bg-[#0d5c46] hover:bg-[#093f30] text-white text-sm font-bold rounded-xl transition"
            >
              Close
            </button>
          </div>
        ) : (
          /* Form Entry Screen View */
          <>
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-xl font-bold text-gray-900">
                  {enquiryType === "Call Request" ? "Request a Call" : "Submit Enquiry"}
                </h3>
                <p className="text-gray-500 text-xs mt-1">
                  Provide urgency information to help us route your request quickly.
                </p>
              </div>
              <button 
                onClick={handleClose} 
                className="text-gray-400 hover:text-gray-600 focus:outline-none text-xl p-1"
              >
                ✕
              </button>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-xs mb-4">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Urgency Selector */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-2">
                  How urgent is your requirement?
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {[
                    { label: "Immediate", val: "Immediate", desc: "Looking to move or buy as soon as possible" },
                    { label: "Within 15 Days", val: "Within 15 Days", desc: "Planning to finalize in the next couple of weeks" },
                    { label: "Just Exploring", val: "Just Exploring", desc: "Comparing properties, no immediate plans" }
                  ].map((opt) => (
                    <label 
                      key={opt.val} 
                      className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition ${
                        urgency === opt.val 
                          ? "border-black bg-neutral-50/50" 
                          : "border-gray-200 hover:bg-neutral-50/20"
                      }`}
                    >
                      <input
                        type="radio"
                        name="urgency"
                        value={opt.val}
                        checked={urgency === opt.val}
                        onChange={() => setUrgency(opt.val)}
                        className="mt-1 accent-black"
                      />
                      <div>
                        <span className="block text-sm font-semibold text-gray-900">{opt.label}</span>
                        <span className="block text-[11px] text-gray-500 mt-0.5">{opt.desc}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Notes field */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-2">
                  Any custom message or questions? (Optional)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Best time to call, specific requirements, floor preferences..."
                  rows={3}
                  className="w-full p-3 text-sm text-black border border-gray-200 rounded-xl outline-none focus:ring-1 focus:ring-black placeholder-gray-400"
                />
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-1/2 py-3 border border-gray-200 text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-50"
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-3 bg-[#0d5c46] hover:bg-[#093f30] text-white text-sm font-bold rounded-xl transition"
                  disabled={submitting}
                >
                  {submitting ? "Submitting..." : "Submit"}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
