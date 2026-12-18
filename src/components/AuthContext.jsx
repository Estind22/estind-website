"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import apiClient, { API_ROUTES } from "@/lib/api";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showLoginModal, setShowLoginModal] = useState(false);

  // States inside Login Modal
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [otp, setOtp] = useState("");
  
  const [step, setStep] = useState(1); // 1: input phone/name, 2: input OTP
  const [modalError, setModalError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [isNewUser, setIsNewUser] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  // Load customer profile on startup if token exists
  useEffect(() => {
    const token = localStorage.getItem("estind-customer-token");
    if (token) {
      // Set header token for axios requests
      apiClient.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      
      apiClient
        .get(API_ROUTES.CUSTOMER_PROFILE)
        .then((res) => {
          if (res.data?.success && res.data?.data) {
            setCustomer(res.data.data);
          } else {
            handleLogout();
          }
        })
        .catch(() => {
          handleLogout();
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const handleLogout = () => {
    setCustomer(null);
    localStorage.removeItem("estind-customer-token");
    delete apiClient.defaults.headers.common["Authorization"];
  };

  // Step 1: Submit Phone & optional Name
  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setModalError("");
    setSubmitting(true);

    if (!phone || phone.trim().length < 10) {
      setModalError("Please enter a valid phone number.");
      setSubmitting(false);
      return;
    }

    try {
      await apiClient.post(API_ROUTES.CUSTOMER_OTP_REQUEST, {
        phone: phone.trim(),
        name: isNewUser ? name.trim() : undefined,
      });
      setStep(2);
      setResendCooldown(30);
    } catch (err) {
      const errMsg = err.response?.data?.message || "";
      if (errMsg.includes("name is required")) {
        setIsNewUser(true);
        setModalError("It looks like you are new! Please enter your name to register.");
      } else {
        setModalError(errMsg || "Failed to send OTP. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Step 2: Submit OTP code
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setModalError("");
    setSubmitting(true);

    if (!otp || otp.trim().length !== 6) {
      setModalError("Please enter a 6-digit OTP code.");
      setSubmitting(false);
      return;
    }

    try {
      const res = await apiClient.post(API_ROUTES.CUSTOMER_OTP_VERIFY, {
        phone: phone.trim(),
        otp: otp.trim(),
      });

      const { customer: customerData, token } = res.data.data;
      
      // Save token in localStorage and default headers
      localStorage.setItem("estind-customer-token", token);
      apiClient.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      
      setCustomer(customerData);
      
      // Reset Modal & close
      setShowLoginModal(false);
      resetModalState();
    } catch (err) {
      setModalError(err.response?.data?.message || "Invalid OTP code.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || submitting) return;
    setModalError("");
    setSubmitting(true);
    try {
      await apiClient.post(API_ROUTES.CUSTOMER_OTP_REQUEST, {
        phone: phone.trim(),
        name: isNewUser ? name.trim() : undefined,
      });
      setResendCooldown(30);
    } catch (err) {
      setModalError(err.response?.data?.message || "Failed to resend OTP. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const resetModalState = () => {
    setPhone("");
    setName("");
    setOtp("");
    setStep(1);
    setModalError("");
    setIsNewUser(false);
    setResendCooldown(0);
  };

  const closeLoginModal = () => {
    setShowLoginModal(false);
    resetModalState();
  };

  return (
    <AuthContext.Provider
      value={{
        customer,
        setCustomer,
        loading,
        showLoginModal,
        setShowLoginModal,
        logout: handleLogout,
      }}
    >
      {children}

      {/* Global Login Popup Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
          {/* Backdrop closer */}
          <div className="absolute inset-0" onClick={closeLoginModal} />

          {/* Modal Box */}
          <div className="relative w-full max-w-md bg-white rounded-3xl overflow-hidden shadow-2xl border border-zinc-200 p-8 transform scale-100 transition-all duration-300">
            {/* Close button */}
            <button
              onClick={closeLoginModal}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-zinc-100 text-zinc-400 hover:text-black transition"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="text-center mb-6">
              <span className="text-3xl mb-2 block">🔑</span>
              <h2 className="text-2xl font-black tracking-tight text-zinc-950">
                {step === 1 ? "Welcome to Estind" : "Verification Required"}
              </h2>
              <p className="text-xs text-zinc-500 mt-1">
                {step === 1
                  ? "Log in or register with your mobile number"
                  : `Enter the 6-digit OTP code sent to ${phone}`}
              </p>
            </div>

            {modalError && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-xl p-3 mb-4 text-center">
                {modalError}
              </div>
            )}

            {step === 1 ? (
              <form onSubmit={handleRequestOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. +91 9999999999"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent text-sm transition"
                  />
                </div>

                {isNewUser && (
                  <div>
                    <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                      Your Full Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Rahul Sharma"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent text-sm transition"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-xl bg-black text-white hover:bg-zinc-800 text-sm font-semibold transition disabled:bg-zinc-400 disabled:cursor-not-allowed shadow-lg shadow-black/10"
                >
                  {submitting ? "Sending OTP..." : "Request OTP"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                    Enter 6-Digit OTP
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    placeholder="••••••"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-zinc-200 tracking-[0.4em] text-center font-mono font-bold focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent text-lg transition"
                  />
                  <div className="mt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      disabled={resendCooldown > 0 || submitting}
                      className="text-xs font-semibold text-zinc-600 hover:text-black disabled:text-zinc-400 disabled:cursor-not-allowed transition"
                    >
                      {resendCooldown > 0 ? `Resend OTP in ${resendCooldown}s` : "Resend OTP"}
                    </button>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="w-1/3 py-3 rounded-xl border border-zinc-200 text-zinc-600 hover:bg-zinc-50 text-xs font-semibold transition"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 py-3 rounded-xl bg-black text-white hover:bg-zinc-800 text-sm font-semibold transition disabled:bg-zinc-400 disabled:cursor-not-allowed shadow-lg shadow-black/10"
                  >
                    {submitting ? "Verifying..." : "Verify & Login"}
                  </button>
                </div>
              </form>
            )}

            <p className="text-[10px] text-center text-zinc-400 mt-6 leading-relaxed">
              By proceeding, you agree to Estind's <a href="/terms-and-conditions" className="underline hover:text-black">Terms of Service</a> & <a href="/privacy-policy" className="underline hover:text-black">Privacy Policy</a>.
            </p>
          </div>
        </div>
      )}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
