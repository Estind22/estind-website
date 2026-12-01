"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthContext";
import { useLocation } from "@/components/LocationContext";
import apiClient, { API_ROUTES } from "@/lib/api";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Typography,
  Stack,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Select,
  MenuItem,
} from "@mui/material";
import LocalMallIcon from "@mui/icons-material/LocalMall";
import HomeIcon from "@mui/icons-material/Home";
import PhoneIcon from "@mui/icons-material/Phone";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import ForumIcon from "@mui/icons-material/Forum";
import HomeWorkIcon from "@mui/icons-material/HomeWork";
import GavelIcon from "@mui/icons-material/Gavel";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import DescriptionIcon from "@mui/icons-material/Description";
import LogoutIcon from "@mui/icons-material/Logout";
import ApartmentIcon from "@mui/icons-material/Apartment";
import ServiceOrderCard from "./components/ServiceOrderCard";
import { buildPropertyPath } from "@/lib/seo";

const NAV_GROUPS = [
  {
    group: "Orders & Bookings",
    items: [
      { key: "services", label: "Service Orders", Icon: LocalMallIcon },
      { key: "bookings", label: "Property Bookings", Icon: ApartmentIcon },
    ],
  },
  {
    group: "Enquiries & Legal",
    items: [
      { key: "enquiries", label: "Property Enquiries", Icon: ForumIcon },
      { key: "legal", label: "Legal Support", Icon: GavelIcon },
    ],
  },
  {
    group: "Portfolio & Account",
    items: [
      { key: "listings", label: "My Listings", Icon: HomeWorkIcon },
      { key: "addresses", label: "Saved Addresses", Icon: HomeIcon },
    ],
  },
];

const FLAT_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

export default function CustomerProfilePage() {
  const router = useRouter();
  const { customer, setCustomer, setShowLoginModal, logout } = useAuth();
  const { selectedCity } = useLocation();

  // Active Sidebar Section
  const [activeSection, setActiveSection] = useState("services"); // "services" | "bookings" | "enquiries" | "legal" | "listings" | "addresses"
  const [legalEnabled, setLegalEnabled] = useState(true);

  // Data states
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const [propertyBookings, setPropertyBookings] = useState([]);
  const [propertyBookingsLoading, setPropertyBookingsLoading] = useState(false);

  const [enquiries, setEnquiries] = useState([]);
  const [enquiriesLoading, setEnquiriesLoading] = useState(false);

  const [legalEnquiries, setLegalEnquiries] = useState([]);
  const [legalEnquiriesLoading, setLegalEnquiriesLoading] = useState(false);
  const [downloadingId, setDownloadingId] = useState(null);

  const [myProperties, setMyProperties] = useState([]);
  const [myPropertiesLoading, setMyPropertiesLoading] = useState(false);

  const [addresses, setAddresses] = useState([]);
  const [addressesLoading, setAddressesLoading] = useState(false);

  // Edit Profile States
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDob, setNewDob] = useState("");
  const [saveProfileLoading, setSaveProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);

  // Address Dialog States
  const [addressDialogOpen, setAddressDialogOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [citiesList, setCitiesList] = useState([]);
  const [addressLine, setAddressLine] = useState("");
  const [landmark, setLandmark] = useState("");
  const [cityVal, setCityVal] = useState("");
  const [stateVal, setStateVal] = useState("");
  const [pincodeVal, setPincodeVal] = useState("");
  const [addressType, setAddressType] = useState("Home");
  const [addressError, setAddressError] = useState("");
  const [savingAddress, setSavingAddress] = useState(false);

  const fetchServiceOrders = async () => {
    setOrdersLoading(true);
    try {
      const res = await apiClient.get(API_ROUTES.MY_SERVICE_ORDERS);
      setOrders(res.data?.data || []);
    } catch (err) {
      console.error("Failed to load customer service orders", err);
    } finally {
      setOrdersLoading(false);
    }
  };

  const fetchPropertyBookings = async () => {
    setPropertyBookingsLoading(true);
    try {
      const res = await apiClient.get(API_ROUTES.MY_PROPERTY_BOOKINGS);
      setPropertyBookings(res.data?.data || []);
    } catch (err) {
      console.error("Failed to load customer property bookings", err);
    } finally {
      setPropertyBookingsLoading(false);
    }
  };

  const fetchAddresses = async () => {
    setAddressesLoading(true);
    try {
      const res = await apiClient.get(API_ROUTES.CUSTOMER_ADDRESSES);
      setAddresses(res.data?.data || []);
    } catch (err) {
      console.error("Failed to load customer addresses", err);
    } finally {
      setAddressesLoading(false);
    }
  };

  const fetchCities = async () => {
    try {
      const res = await apiClient.get(API_ROUTES.CITIES, { params: { active: true } });
      setCitiesList(res.data?.data?.cities || []);
    } catch (err) {
      console.error("Failed to load cities", err);
    }
  };

  const fetchEnquiries = async () => {
    setEnquiriesLoading(true);
    try {
      const res = await apiClient.get("/enquiries/my-enquiries");
      setEnquiries(res.data?.data || res.data || []);
    } catch (err) {
      console.error("Failed to load customer enquiries", err);
    } finally {
      setEnquiriesLoading(false);
    }
  };

  const fetchLegalEnquiries = async () => {
    setLegalEnquiriesLoading(true);
    try {
      const res = await apiClient.get(API_ROUTES.MY_LEGAL_ENQUIRIES);
      setLegalEnquiries(res.data?.data || res.data || []);
    } catch (err) {
      console.error("Failed to load customer legal enquiries", err);
    } finally {
      setLegalEnquiriesLoading(false);
    }
  };

  const fetchMyProperties = async () => {
    setMyPropertiesLoading(true);
    try {
      const res = await apiClient.get(API_ROUTES.MY_PROPERTIES);
      setMyProperties(res.data?.data || []);
    } catch (err) {
      console.error("Failed to load customer properties", err);
    } finally {
      setMyPropertiesLoading(false);
    }
  };

  // Initial Load for all sections so sidebar badge counts stay accurate
  useEffect(() => {
    apiClient
      .get(API_ROUTES.SETTING_BY_KEY("legal_support_enabled"))
      .then((res) => setLegalEnabled(res.data?.data?.value !== false))
      .catch(() => setLegalEnabled(true));

    if (customer) {
      fetchServiceOrders();
      fetchPropertyBookings();
      fetchEnquiries();
      fetchLegalEnquiries();
      fetchMyProperties();
      fetchAddresses();
      fetchCities();
    } else {
      setShowLoginModal(true);
    }
  }, [customer]);

  // Direct jump via ?tab=legal or ?section=...
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get("tab") || params.get("section");
    if (tabParam && FLAT_NAV_ITEMS.some((i) => i.key === tabParam)) {
      setActiveSection(tabParam);
    }
  }, []);

  const handleSelectSection = (key) => {
    setActiveSection(key);
    if (key === "services") fetchServiceOrders();
    else if (key === "bookings") fetchPropertyBookings();
    else if (key === "enquiries") fetchEnquiries();
    else if (key === "legal") fetchLegalEnquiries();
    else if (key === "listings") fetchMyProperties();
    else if (key === "addresses") fetchAddresses();
  };

  const handleDownloadDocument = async (enq) => {
    if (!enq?.documentUrl) return;
    setDownloadingId(enq._id);
    const fileName = enq.documentName || `${enq.serviceTitle || "Legal-Document"}.pdf`;
    try {
      const response = await fetch(enq.documentUrl);
      if (!response.ok) throw new Error("Direct download failed");
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(enq.documentUrl, "_blank", "noopener,noreferrer");
    } finally {
      setDownloadingId(null);
    }
  };

  const handleOpenEditProfile = () => {
    setProfileError("");
    setNewName(customer?.name || "");
    setNewDob(customer?.dob ? new Date(customer.dob).toISOString().split("T")[0] : "");
    setEditProfileOpen(true);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileError("");
    setSaveProfileLoading(true);

    if (!newName.trim()) {
      setProfileError("Name is required");
      setSaveProfileLoading(false);
      return;
    }

    try {
      const res = await apiClient.put(API_ROUTES.CUSTOMER_PROFILE, {
        name: newName,
        dob: newDob || null,
      });
      if (res.data?.success) {
        setCustomer?.(res.data.data);
        setEditProfileOpen(false);
        if (!setCustomer) router.refresh();
      }
    } catch (err) {
      setProfileError(err.response?.data?.message || "Failed to save profile. Please try again.");
    } finally {
      setSaveProfileLoading(false);
    }
  };

  const handleOpenAddressDialog = (addr = null) => {
    setAddressError("");
    if (addr) {
      setEditingAddress(addr);
      setAddressLine(addr.addressLine || "");
      setLandmark(addr.landmark || "");
      setCityVal(addr.city?._id || addr.city || "");
      setStateVal(addr.state || "");
      setPincodeVal(addr.pincode || "");
      setAddressType(addr.addressType || "Home");
    } else {
      setEditingAddress(null);
      setAddressLine("");
      setLandmark("");
      setCityVal(selectedCity?._id || "");
      setStateVal("");
      setPincodeVal("");
      setAddressType("Home");
    }
    setAddressDialogOpen(true);
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    setAddressError("");
    setSavingAddress(true);

    if (!addressLine || !cityVal || !stateVal || !pincodeVal) {
      setAddressError("Please fill in all required fields.");
      setSavingAddress(false);
      return;
    }

    try {
      const payload = {
        addressLine,
        landmark,
        city: cityVal,
        state: stateVal,
        pincode: pincodeVal,
        addressType,
      };

      if (editingAddress) {
        await apiClient.put(`${API_ROUTES.CUSTOMER_ADDRESSES}/${editingAddress._id}`, payload);
      } else {
        await apiClient.post(API_ROUTES.CUSTOMER_ADDRESSES, payload);
      }

      await fetchAddresses();
      setAddressDialogOpen(false);
    } catch (err) {
      setAddressError(err.response?.data?.message || "Failed to save address.");
    } finally {
      setSavingAddress(false);
    }
  };

  const handleDeleteAddress = async (id) => {
    if (!confirm("Are you sure you want to delete this address?")) return;
    try {
      await apiClient.delete(`${API_ROUTES.CUSTOMER_ADDRESSES}/${id}`);
      await fetchAddresses();
    } catch (err) {
      console.error("Failed to delete address", err);
    }
  };

  const countsMap = {
    services: orders.length,
    bookings: propertyBookings.length,
    enquiries: enquiries.length,
    legal: legalEnquiries.length,
    listings: myProperties.length,
    addresses: addresses.length,
  };

  const hasReadyLegalDoc = legalEnquiries.some((e) => Boolean(e.documentUrl));
  const citySlug = selectedCity?.slug || "noida";

  if (!customer) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-24 px-4 text-center bg-[#f4f6f9]">
        <Typography variant="h5" fontWeight="800" sx={{ mb: 1.5, color: "#0f172a" }}>
          Authentication Required
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
          Please login to view your profile details, bookings, enquiries, and documents.
        </Typography>
        <Button
          variant="contained"
          onClick={() => setShowLoginModal(true)}
          sx={{
            bgcolor: "#0028b8",
            "&:hover": { bgcolor: "#001f8f" },
            borderRadius: "12px",
            textTransform: "none",
            fontWeight: 700,
            px: 4,
            py: 1.25,
          }}
        >
          Login Now
        </Button>
      </div>
    );
  }

  return (
    <div className="bg-[#f4f6f9] flex-1 w-full pb-20">
      <div className="w-full px-4 sm:px-8 lg:px-12 py-7 sm:py-9">
        <div className="max-w-[1400px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT STICKY SIDEBAR (Desktop) & Compact Mobile Identity Card */}
          <aside className="lg:col-span-3 lg:sticky lg:top-24 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)] overflow-hidden">
              {/* Clean Minimal Identity Header */}
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-full bg-slate-100 border border-slate-200/90 text-[#0028b8] flex items-center justify-center font-bold text-base shrink-0">
                    {customer.name?.[0]?.toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <h1 className="text-[15px] font-bold text-slate-900 truncate tracking-tight leading-snug">
                      {customer.name}
                    </h1>
                    <p className="text-xs text-slate-500 font-medium mt-0.5 flex items-center gap-1">
                      <PhoneIcon sx={{ fontSize: 12 }} className="text-slate-400" />
                      <span>{customer.phone}</span>
                    </p>
                  </div>
                </div>

                <IconButton
                  size="small"
                  onClick={handleOpenEditProfile}
                  title="Edit Profile"
                  sx={{
                    color: "#64748b",
                    "&:hover": { color: "#0f172a", bgcolor: "#f1f5f9" },
                  }}
                >
                  <EditIcon sx={{ fontSize: 16 }} />
                </IconButton>
              </div>

              {/* Desktop Vertical Categorized Navigation */}
              <div className="hidden lg:block p-3 space-y-4">
                {NAV_GROUPS.map((group) => (
                  <div key={group.group} className="space-y-0.5">
                    <span className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-widest text-slate-400 block">
                      {group.group}
                    </span>

                    {group.items.map(({ key, label, Icon }) => {
                      const isActive = activeSection === key;
                      const count = countsMap[key] || 0;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => handleSelectSection(key)}
                          className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-[13px] transition cursor-pointer ${
                            isActive
                              ? "bg-blue-50/90 text-[#0028b8] font-semibold"
                              : "text-slate-600 font-medium hover:bg-slate-50 hover:text-slate-900"
                          }`}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <Icon
                              sx={{ fontSize: 17 }}
                              className={isActive ? "text-[#0028b8]" : "text-slate-400"}
                            />
                            <span className="truncate">{label}</span>
                            {key === "legal" && hasReadyLegalDoc && (
                              <span
                                className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"
                                title="Document ready for download"
                              />
                            )}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0 tabular-nums ${
                              isActive
                                ? "bg-[#0028b8]/10 text-[#0028b8]"
                                : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ))}

                {/* Bottom Quick Actions */}
                <div className="pt-3 border-t border-slate-100 space-y-1">
                  <Link
                    href="/post-property"
                    className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 hover:border-[#0028b8]/40 bg-white hover:bg-blue-50/40 text-slate-700 hover:text-[#0028b8] text-xs font-semibold transition"
                  >
                    <AddIcon sx={{ fontSize: 15 }} />
                    <span>Post Property</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setLogoutDialogOpen(true)}
                    className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-slate-500 hover:text-red-600 hover:bg-red-50/70 text-xs font-semibold transition cursor-pointer"
                  >
                    <LogoutIcon sx={{ fontSize: 15 }} />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Mobile Horizontal Scrollable Section Pills */}
            <div className="flex lg:hidden items-center gap-2 overflow-x-auto pb-1">
              {FLAT_NAV_ITEMS.map(({ key, label, Icon }) => {
                const isActive = activeSection === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleSelectSection(key)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap border transition cursor-pointer shrink-0 ${
                      isActive
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <Icon sx={{ fontSize: 15 }} />
                    <span>{label}</span>
                    <span
                      className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold tabular-nums ${
                        isActive ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {countsMap[key] || 0}
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* RIGHT WORKSPACE PANEL */}
          <main className="lg:col-span-9 space-y-5 min-w-0">
            {/* 1. SERVICE ORDERS */}
            {activeSection === "services" && (
              <div className="space-y-4">
                <div className="pb-4 border-b border-slate-200/80 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0028b8]">
                      Service Orders
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1">
                      Track your scheduled home &amp; repair service bookings.
                    </p>
                  </div>
                  <Link
                    href="/services"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200/90 hover:border-[#0028b8]/40 text-[#0028b8] text-xs font-bold shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition shrink-0"
                  >
                    <AddIcon sx={{ fontSize: 16 }} />
                    <span>Book Service</span>
                  </Link>
                </div>

                {ordersLoading ? (
                  <div className="text-center py-16 text-slate-500 font-semibold text-sm bg-white rounded-2xl border border-slate-200/80">
                    Loading orders...
                  </div>
                ) : orders.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-slate-200/80 text-center py-16 px-4">
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#0028b8] flex items-center justify-center mx-auto mb-3">
                      <LocalMallIcon />
                    </div>
                    <h3 className="text-base font-bold text-slate-900">No service orders placed yet</h3>
                    <p className="text-slate-500 text-sm mt-1">
                      Browse our services to book trusted home care professionals.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <ServiceOrderCard key={order._id} order={order} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 2. PROPERTY BOOKINGS */}
            {activeSection === "bookings" && (
              <div className="space-y-4">
                <div className="pb-4 border-b border-slate-200/80 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-indigo-700">
                      Property Bookings
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1">
                      Reserved properties and token booking receipts.
                    </p>
                  </div>
                  <Link
                    href={`/sale/properties-for-sale-in-${citySlug}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200/90 hover:border-indigo-300 text-indigo-700 text-xs font-bold shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition shrink-0"
                  >
                    <span>Browse Properties</span>
                  </Link>
                </div>

                {propertyBookingsLoading ? (
                  <div className="text-center py-16 text-slate-500 font-semibold text-sm bg-white rounded-2xl border border-slate-200/80">
                    Loading bookings...
                  </div>
                ) : propertyBookings.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-slate-200/80 text-center py-16 px-4">
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#0028b8] flex items-center justify-center mx-auto mb-3">
                      <ApartmentIcon />
                    </div>
                    <h3 className="text-base font-bold text-slate-900">No property bookings yet</h3>
                    <p className="text-slate-500 text-sm mt-1">
                      Reserve verified properties online using token booking.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {propertyBookings.map((booking) => (
                      <div
                        key={booking._id}
                        className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-xs"
                      >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {/* Left: Booking Details */}
                          <div className="space-y-4 md:border-r md:border-slate-100 md:pr-6 flex flex-col justify-between">
                            <div className="space-y-3">
                              <div>
                                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                                  Booking ID
                                </span>
                                <span className="font-mono text-sm font-extrabold text-slate-900">
                                  {booking.bookingId}
                                </span>
                              </div>

                              <div>
                                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                                  Booked On
                                </span>
                                <span className="text-xs font-semibold text-slate-700">
                                  {new Date(booking.createdAt).toLocaleDateString("en-US", {
                                    year: "numeric",
                                    month: "short",
                                    day: "numeric",
                                  })}{" "}
                                  at{" "}
                                  {new Date(booking.createdAt).toLocaleTimeString("en-US", {
                                    hour: "numeric",
                                    minute: "2-digit",
                                  })}
                                </span>
                              </div>

                              <div className="h-[1px] bg-slate-100 w-full" />

                              <div className="space-y-1.5">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs text-slate-400 font-bold">Payment Status:</span>
                                  <span
                                    className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${
                                      booking.paymentStatus === "Paid"
                                        ? "bg-green-50 text-green-700 border-green-200"
                                        : booking.paymentStatus === "Failed"
                                        ? "bg-red-50 text-red-700 border-red-200"
                                        : "bg-amber-50 text-amber-700 border-amber-200"
                                    }`}
                                  >
                                    {booking.paymentStatus}
                                  </span>
                                </div>
                                {booking.paymentDetails?.razorpayPaymentId && (
                                  <div className="text-[11px] text-slate-500">
                                    Payment ID:{" "}
                                    <span className="font-mono font-semibold text-slate-700">
                                      {booking.paymentDetails.razorpayPaymentId}
                                    </span>
                                  </div>
                                )}
                                {booking.paymentDetails?.paidAt && (
                                  <div className="text-[11px] text-slate-500">
                                    Paid On:{" "}
                                    <span className="font-semibold text-slate-700">
                                      {new Date(booking.paymentDetails.paidAt).toLocaleDateString("en-US", {
                                        year: "numeric",
                                        month: "short",
                                        day: "numeric",
                                      })}
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="pt-3 border-t border-slate-100 flex justify-between items-center w-full">
                              <span className="text-sm font-bold text-slate-700">Token Amount Paid</span>
                              <span className="text-lg font-extrabold text-[#0028b8]">
                                ₹{booking.amount?.toLocaleString("en-IN")}
                              </span>
                            </div>
                          </div>

                          {/* Right: Property Details */}
                          <div className="flex flex-col justify-between">
                            <div className="space-y-3">
                              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                                Property Reserved
                              </span>
                              {booking.property ? (
                                <div className="flex gap-4 p-3.5 bg-[#f8fafc] rounded-xl border border-slate-200/80">
                                  {booking.property.images?.length > 0 && (
                                    <img
                                      src={booking.property.images[0]}
                                      alt={booking.property.title}
                                      className="w-20 h-20 object-cover rounded-lg border border-slate-200 shrink-0"
                                    />
                                  )}
                                  <div className="space-y-1 min-w-0">
                                    <Link
                                      href={buildPropertyPath(booking.property)}
                                      className="font-bold text-sm text-slate-900 hover:text-[#0028b8] line-clamp-2 leading-snug"
                                    >
                                      {booking.property.title}
                                    </Link>
                                    <p className="text-xs font-semibold text-slate-700">
                                      Total Price: ₹{booking.property.price?.toLocaleString("en-IN") || "Contact"}
                                    </p>
                                    <span className="inline-block text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-blue-50 text-[#0028b8]">
                                      For {booking.property.listingType}
                                    </span>
                                  </div>
                                </div>
                              ) : (
                                <p className="text-xs text-slate-500 italic">Property details unavailable</p>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 3. PROPERTY ENQUIRIES */}
            {activeSection === "enquiries" && (
              <div className="space-y-4">
                <div className="pb-4 border-b border-slate-200/80 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-sky-700">
                      Property Enquiries
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1">
                      Track follow-up status for your requested properties.
                    </p>
                  </div>
                  <Link
                    href={`/sale/properties-for-sale-in-${citySlug}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200/90 hover:border-sky-300 text-sky-700 text-xs font-bold shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition shrink-0"
                  >
                    <span>Explore Properties</span>
                  </Link>
                </div>

                {enquiriesLoading ? (
                  <div className="text-center py-16 text-slate-500 font-semibold text-sm bg-white rounded-2xl border border-slate-200/80">
                    Loading enquiries...
                  </div>
                ) : enquiries.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-slate-200/80 text-center py-16 px-4">
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#0028b8] flex items-center justify-center mx-auto mb-3">
                      <ForumIcon />
                    </div>
                    <h3 className="text-base font-bold text-slate-900">No property enquiries yet</h3>
                    <p className="text-slate-500 text-sm mt-1 max-w-sm mx-auto">
                      Send enquiries or callback requests from any property listing page.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {enquiries.map((enq) => {
                      const propertyTitle = enq.property?.title || "Property Details";
                      const urgencyLabel = enq.urgency || "Immediate";
                      const dateStr = enq.createdAt
                        ? new Date(enq.createdAt).toLocaleDateString("en-IN", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })
                        : "-";
                      const typeLabel = enq.enquiryType || "Enquiry";

                      let statusBg = "bg-amber-50 text-amber-700 border-amber-200";
                      if (enq.status === "Booked" || enq.status === "Contacted") {
                        statusBg = "bg-green-50 text-green-700 border-green-200";
                      } else if (enq.status === "Cancelled") {
                        statusBg = "bg-red-50 text-red-700 border-red-200";
                      } else if (enq.status === "In Progress") {
                        statusBg = "bg-blue-50 text-[#0028b8] border-blue-200";
                      }

                      return (
                        <div key={enq._id} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-blue-50 text-[#0028b8]">
                                  {typeLabel}
                                </span>
                                <span className="text-xs text-slate-400 font-semibold">{dateStr}</span>
                              </div>

                              <h3 className="font-extrabold text-slate-900 text-base mt-1.5">{propertyTitle}</h3>

                              <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-xs text-slate-500">
                                <span>
                                  City: <strong className="text-slate-800">{enq.city?.name || "Local Area"}</strong>
                                </span>
                                <span>
                                  Urgency: <strong className="text-slate-800">{urgencyLabel}</strong>
                                </span>
                                {enq.keyman && (
                                  <span>
                                    Manager:{" "}
                                    <strong className="text-slate-800">
                                      {enq.keyman.name} ({enq.keyman.phoneNo})
                                    </strong>
                                  </span>
                                )}
                              </div>

                              {enq.notes && (
                                <p className="text-xs text-slate-500 bg-[#f8fafc] p-2.5 rounded-xl mt-3 border border-slate-100 italic">
                                  &ldquo;{enq.notes}&rdquo;
                                </p>
                              )}
                            </div>

                            <span className={`text-xs font-bold px-3 py-1 rounded-full border shrink-0 ${statusBg}`}>
                              {enq.status}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* 4. LEGAL SUPPORT REQUESTS & DOCUMENT DOWNLOAD */}
            {activeSection === "legal" && (
              <div className="space-y-4">
                <div className="pb-4 border-b border-slate-200/80 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-emerald-800">
                      Legal Support Requests
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1">
                      Track your Rent Agreement / legal drafts and download finished documents.
                    </p>
                  </div>
                  {legalEnabled && (
                    <Link
                      href="/legal-support"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0028b8] hover:bg-[#001f8f] text-white text-xs font-bold shadow-[0_1px_2px_rgba(15,23,42,0.08)] transition shrink-0"
                    >
                      <AddIcon sx={{ fontSize: 16 }} />
                      <span>New Legal Request</span>
                    </Link>
                  )}
                </div>

                {legalEnquiriesLoading ? (
                  <div className="text-center py-16 text-slate-500 font-semibold text-sm bg-white rounded-2xl border border-slate-200/80">
                    Loading legal requests...
                  </div>
                ) : legalEnquiries.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-slate-200/80 text-center py-16 px-4">
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#0028b8] flex items-center justify-center mx-auto mb-3">
                      <GavelIcon />
                    </div>
                    <h3 className="text-base font-bold text-slate-900">No legal requests submitted yet</h3>
                    <p className="text-slate-500 text-sm mt-1 max-w-sm mx-auto">
                      Request Rent Agreements, Sale Deeds, or Title Verification and download final PDFs right here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {legalEnquiries.map((enq) => {
                      const dateStr = enq.createdAt
                        ? new Date(enq.createdAt).toLocaleDateString("en-IN", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })
                        : "-";

                      let statusBg = "bg-amber-50 text-amber-700 border-amber-200";
                      if (enq.status === "Completed") {
                        statusBg = "bg-emerald-50 text-emerald-700 border-emerald-200";
                      } else if (enq.status === "Cancelled") {
                        statusBg = "bg-red-50 text-red-700 border-red-200";
                      } else if (enq.status === "In Progress") {
                        statusBg = "bg-blue-50 text-[#0028b8] border-blue-200";
                      }

                      return (
                        <div
                          key={enq._id}
                          className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4"
                        >
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-blue-50 text-[#0028b8]">
                                  <GavelIcon sx={{ fontSize: 12 }} />
                                  Legal Support
                                </span>
                                <span className="text-xs text-slate-400 font-semibold">{dateStr}</span>
                              </div>

                              <h3 className="font-extrabold text-slate-900 text-base sm:text-lg mt-1">
                                {enq.serviceTitle}
                              </h3>

                              {(enq.cityName || enq.propertyAddress) && (
                                <p className="text-xs text-slate-500">
                                  <strong className="text-slate-700">
                                    {[enq.propertyAddress, enq.cityName].filter(Boolean).join(", ")}
                                  </strong>
                                </p>
                              )}

                              {enq.notes && (
                                <p className="text-xs text-slate-500 bg-[#f8fafc] p-2.5 rounded-xl mt-2 border border-slate-100 italic">
                                  &ldquo;{enq.notes}&rdquo;
                                </p>
                              )}
                            </div>

                            <span className={`text-xs font-bold px-3 py-1 rounded-full border shrink-0 ${statusBg}`}>
                              {enq.status}
                            </span>
                          </div>

                          {enq.documentUrl ? (
                            <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="w-9 h-9 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                                  <DescriptionIcon fontSize="small" />
                                </div>
                                <div className="min-w-0">
                                  <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                                    {enq.documentName || "Legal Document.pdf"}
                                  </p>
                                  <p className="text-[11px] font-semibold text-emerald-700">
                                    Final document ready to download
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                                <a
                                  href={enq.documentUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:border-[#0028b8] text-slate-700 hover:text-[#0028b8] text-xs font-bold transition"
                                >
                                  <OpenInNewIcon sx={{ fontSize: 15 }} />
                                  <span>View</span>
                                </a>
                                <button
                                  type="button"
                                  disabled={downloadingId === enq._id}
                                  onClick={() => handleDownloadDocument(enq)}
                                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#0028b8] hover:bg-[#001f8f] text-white text-xs font-bold transition cursor-pointer disabled:opacity-60"
                                >
                                  <FileDownloadIcon sx={{ fontSize: 16 }} />
                                  <span>{downloadingId === enq._id ? "Downloading..." : "Download"}</span>
                                </button>
                              </div>
                            </div>
                          ) : (
                            enq.status !== "Cancelled" && (
                              <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs font-medium text-slate-500">
                                Document in progress — once finalized by our legal team, your downloadable file will appear here.
                              </div>
                            )
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* 5. MY LISTINGS */}
            {activeSection === "listings" && (
              <div className="space-y-4">
                <div className="pb-4 border-b border-slate-200/80 flex flex-wrap justify-between items-end gap-4">
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-violet-700">
                      My Property Listings
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1">
                      Track approval status and details of your posted properties.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => router.push("/post-property")}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0028b8] hover:bg-[#001f8f] text-white text-xs font-bold shadow-[0_1px_2px_rgba(15,23,42,0.08)] transition cursor-pointer shrink-0"
                  >
                    <AddIcon sx={{ fontSize: 16 }} />
                    <span>Post Property</span>
                  </button>
                </div>

                {myPropertiesLoading ? (
                  <div className="text-center py-16 text-slate-500 font-semibold text-sm bg-white rounded-2xl border border-slate-200/80">
                    Loading listings...
                  </div>
                ) : myProperties.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-slate-200/80 text-center py-16 px-4">
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#0028b8] flex items-center justify-center mx-auto mb-3">
                      <HomeWorkIcon />
                    </div>
                    <h3 className="text-base font-bold text-slate-900">No listings submitted yet</h3>
                    <p className="text-slate-500 text-sm mt-1 max-w-sm mx-auto">
                      Post your property for sale or rent to connect with verified buyers and tenants.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {myProperties.map((prop) => {
                      const image = prop.images?.length > 0 ? prop.images[0] : "/hero_bg.png";
                      const dateStr = prop.createdAt
                        ? new Date(prop.createdAt).toLocaleDateString("en-IN", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })
                        : "-";

                      let approvalBg = "bg-amber-50 text-amber-700 border-amber-200";
                      if (prop.status === "Approved") approvalBg = "bg-green-50 text-green-700 border-green-200";
                      else if (prop.status === "Rejected") approvalBg = "bg-red-50 text-red-700 border-red-200";

                      let bookingBg = "bg-emerald-600 text-white";
                      if (prop.bookingStatus === "Reserved") bookingBg = "bg-amber-600 text-white";
                      else if (prop.bookingStatus === "Booked") bookingBg = "bg-[#0028b8] text-white";

                      return (
                        <div key={prop._id} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                          <div className="flex flex-col md:flex-row gap-5">
                            <div className="w-full md:w-48 h-36 relative rounded-xl overflow-hidden border border-slate-200 shrink-0">
                              <img src={image} alt={prop.title} className="w-full h-full object-cover" />
                              <span className="absolute top-2.5 left-2.5 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#0028b8] text-white">
                                For {prop.listingType}
                              </span>
                            </div>

                            <div className="flex-1 flex flex-col justify-between min-w-0">
                              <div className="space-y-2">
                                <div className="flex flex-wrap gap-2 items-center">
                                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${approvalBg}`}>
                                    Approval: {prop.status || "Pending"}
                                  </span>
                                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${bookingBg}`}>
                                    {prop.bookingStatus || "Available"}
                                  </span>
                                  <span className="text-[11px] text-slate-400 font-medium ml-auto">{dateStr}</span>
                                </div>

                                <Link
                                  href={buildPropertyPath(prop)}
                                  className="block font-extrabold text-slate-900 text-lg hover:text-[#0028b8] line-clamp-1 leading-snug mt-1 transition-colors"
                                >
                                  {prop.title}
                                </Link>

                                <p className="text-slate-500 text-xs font-semibold">
                                  {prop.locality?.name || "Locality"}
                                  {prop.city?.name ? `, ${prop.city.name}` : ""}
                                </p>

                                <div className="flex items-center gap-4 text-xs text-slate-500 mt-2">
                                  <span>
                                    Size: <strong className="text-slate-800">{prop.areaValue} {prop.areaUnit}</strong>
                                  </span>
                                  {prop.propertyType && (
                                    <span>
                                      Type: <strong className="text-slate-800">{prop.propertyType}</strong>
                                    </span>
                                  )}
                                </div>
                              </div>

                              <div className="flex justify-between items-center mt-4 pt-3 border-t border-slate-100">
                                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Listing Price</span>
                                <span className="text-lg font-extrabold text-slate-900">
                                  ₹{prop.price?.toLocaleString("en-IN")}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* 6. SAVED ADDRESSES */}
            {activeSection === "addresses" && (
              <div className="space-y-4">
                <div className="pb-4 border-b border-slate-200/80 flex flex-wrap justify-between items-end gap-4">
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-teal-700">
                      Saved Addresses
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1">
                      Manage addresses used for home service deliveries.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleOpenAddressDialog(null)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0028b8] hover:bg-[#001f8f] text-white text-xs font-bold shadow-[0_1px_2px_rgba(15,23,42,0.08)] transition cursor-pointer shrink-0"
                  >
                    <AddIcon sx={{ fontSize: 16 }} />
                    <span>Add Address</span>
                  </button>
                </div>

                {addressesLoading ? (
                  <div className="text-center py-12 text-slate-500 font-semibold text-sm bg-white rounded-2xl border border-slate-200/80">
                    Loading addresses...
                  </div>
                ) : addresses.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-slate-200/80 text-center py-16 px-4">
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#0028b8] flex items-center justify-center mx-auto mb-3">
                      <HomeIcon />
                    </div>
                    <h3 className="text-base font-bold text-slate-900">No saved addresses</h3>
                    <p className="text-slate-500 text-sm mt-1">Add an address to book home services faster.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {addresses.map((addr) => (
                      <div
                        key={addr._id}
                        className="p-5 border border-slate-200/80 rounded-2xl bg-white relative shadow-xs hover:border-blue-200 transition"
                      >
                        <div className="flex items-center gap-2 mb-2.5">
                          <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-blue-50 text-[#0028b8]">
                            {addr.addressType}
                          </span>
                          {addr.isDefault && (
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Default</span>
                          )}
                        </div>

                        <p className="text-sm font-bold text-slate-900 pr-16">{addr.addressLine}</p>
                        {addr.landmark && (
                          <p className="text-xs text-slate-500 mt-1">Landmark: {addr.landmark}</p>
                        )}
                        <p className="text-xs text-slate-500 mt-1">
                          {addr.city?.name || "Local"}, {addr.state} - {addr.pincode}
                        </p>

                        <div className="absolute top-3.5 right-3.5 flex gap-0.5">
                          <IconButton
                            size="small"
                            onClick={() => handleOpenAddressDialog(addr)}
                            sx={{ color: "#475569", "&:hover": { color: "#0028b8", bgcolor: "#eff6ff" } }}
                          >
                            <EditIcon sx={{ fontSize: 16 }} />
                          </IconButton>
                          <IconButton size="small" onClick={() => handleDeleteAddress(addr._id)} color="error">
                            <DeleteIcon sx={{ fontSize: 16 }} />
                          </IconButton>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </main>
        </div>
      </div>

      {/* DIALOG: Edit Profile details */}
      <Dialog open={editProfileOpen} onClose={() => setEditProfileOpen(false)} maxWidth="xs" fullWidth>
        <form onSubmit={handleSaveProfile}>
          <DialogTitle fontWeight="bold">Edit Profile Details</DialogTitle>

          <DialogContent dividers>
            <Stack spacing={3}>
              {profileError && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-xl p-3 text-center">
                  {profileError}
                </div>
              )}

              <TextField
                label="Full Name"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                size="small"
                fullWidth
              />

              <TextField
                label="Date of Birth"
                type="date"
                slotProps={{ inputLabel: { shrink: true } }}
                value={newDob}
                onChange={(e) => setNewDob(e.target.value)}
                size="small"
                fullWidth
              />
            </Stack>
          </DialogContent>

          <DialogActions sx={{ p: 3, gap: 1 }}>
            <Button
              onClick={() => setEditProfileOpen(false)}
              variant="outlined"
              disabled={saveProfileLoading}
              sx={{ borderRadius: "10px", textTransform: "none" }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={saveProfileLoading}
              sx={{
                bgcolor: "#0028b8",
                "&:hover": { bgcolor: "#001f8f" },
                borderRadius: "10px",
                textTransform: "none",
                fontWeight: 700,
              }}
            >
              {saveProfileLoading ? "Saving..." : "Save Details"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* DIALOG: Add / Edit Address */}
      <Dialog open={addressDialogOpen} onClose={() => setAddressDialogOpen(false)} maxWidth="sm" fullWidth>
        <form onSubmit={handleSaveAddress}>
          <DialogTitle fontWeight="bold">
            {editingAddress ? "Edit Service Address" : "Add Service Address"}
          </DialogTitle>

          <DialogContent dividers>
            <Stack spacing={3}>
              {addressError && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-xl p-3 text-center">
                  {addressError}
                </div>
              )}

              <TextField
                label="Flat/House No, Building, Road"
                required
                value={addressLine}
                onChange={(e) => setAddressLine(e.target.value)}
                size="small"
                fullWidth
              />

              <TextField
                label="Landmark (Optional)"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                size="small"
                fullWidth
              />

              <FormControl size="small" fullWidth required>
                <FormLabel sx={{ mb: 1, fontSize: 12, fontWeight: 700 }}>City</FormLabel>
                <Select value={cityVal} onChange={(e) => setCityVal(e.target.value)} displayEmpty>
                  <MenuItem value="" disabled>Select City</MenuItem>
                  {citiesList.map((c) => (
                    <MenuItem key={c._id} value={c._id}>
                      {c.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Stack direction="row" spacing={2}>
                <TextField
                  label="State"
                  required
                  value={stateVal}
                  onChange={(e) => setStateVal(e.target.value)}
                  size="small"
                  fullWidth
                />
                <TextField
                  label="Pincode"
                  required
                  value={pincodeVal}
                  onChange={(e) => setPincodeVal(e.target.value)}
                  size="small"
                  fullWidth
                />
              </Stack>

              <FormControl component="fieldset">
                <FormLabel component="legend" sx={{ fontSize: 12, fontWeight: 700 }}>
                  Address Type
                </FormLabel>
                <RadioGroup row value={addressType} onChange={(e) => setAddressType(e.target.value)}>
                  <FormControlLabel value="Home" control={<Radio color="default" />} label="Home" />
                  <FormControlLabel value="Office" control={<Radio color="default" />} label="Office" />
                  <FormControlLabel value="Other" control={<Radio color="default" />} label="Other" />
                </RadioGroup>
              </FormControl>
            </Stack>
          </DialogContent>

          <DialogActions sx={{ p: 3, gap: 1 }}>
            <Button
              onClick={() => setAddressDialogOpen(false)}
              variant="outlined"
              disabled={savingAddress}
              sx={{ borderRadius: "10px", textTransform: "none" }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={savingAddress}
              sx={{
                bgcolor: "#0028b8",
                "&:hover": { bgcolor: "#001f8f" },
                borderRadius: "10px",
                textTransform: "none",
                fontWeight: 700,
              }}
            >
              {savingAddress ? "Saving..." : "Save Address"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* DIALOG: Logout Confirmation */}
      <Dialog open={logoutDialogOpen} onClose={() => setLogoutDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle fontWeight="bold">Confirm Logout</DialogTitle>
        <DialogContent>
          <p className="text-sm text-slate-600">Are you sure you want to log out of your Estind account?</p>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          <Button
            onClick={() => setLogoutDialogOpen(false)}
            variant="outlined"
            sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 700 }}
          >
            Cancel
          </Button>
          <Button
            onClick={() => {
              setLogoutDialogOpen(false);
              logout();
              router.push("/");
            }}
            variant="contained"
            color="error"
            sx={{ borderRadius: "10px", textTransform: "none", fontWeight: 700 }}
          >
            Logout
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
