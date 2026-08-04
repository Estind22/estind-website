"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthContext";
import { useLocation } from "@/components/LocationContext";
import apiClient, { API_ROUTES } from "@/lib/api";
import { useRouter } from "next/navigation";
import {
  Typography,
  Stack,
  Button,
  Tabs,
  Tab,
  Box,
  Divider,
  Paper,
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
  MenuItem
} from "@mui/material";
import LocalMallIcon from "@mui/icons-material/LocalMall";
import HomeIcon from "@mui/icons-material/Home";
import PersonIcon from "@mui/icons-material/Person";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import PhoneIcon from "@mui/icons-material/Phone";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import ForumIcon from "@mui/icons-material/Forum";
import HomeWorkIcon from "@mui/icons-material/HomeWork";
import ServiceOrderCard from "./components/ServiceOrderCard";
import Link from "next/link";

export default function CustomerProfilePage() {
  const router = useRouter();
  const { customer, setCustomer, showLoginModal, setShowLoginModal } = useAuth();
  const { selectedCity } = useLocation();

  // Profile tab selection state
  const [activeTab, setActiveTab] = useState(0); // 0: My Orders, 1: My Addresses, 2: My Enquiries

  // Enquiries states
  const [enquiries, setEnquiries] = useState([]);
  const [enquiriesLoading, setEnquiriesLoading] = useState(false);

  // Listings states
  const [myProperties, setMyProperties] = useState([]);
  const [myPropertiesLoading, setMyPropertiesLoading] = useState(false);

  // Orders Sub-sidebar category state
  const [orderCategory, setOrderCategory] = useState("services"); // "services" | "properties" | "rent"

  // Data states
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [propertyBookings, setPropertyBookings] = useState([]);
  const [propertyBookingsLoading, setPropertyBookingsLoading] = useState(false);
  const [addresses, setAddresses] = useState([]);
  const [addressesLoading, setAddressesLoading] = useState(false);

  // Edit Profile States
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDob, setNewDob] = useState("");
  const [saveProfileLoading, setSaveProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState("");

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

  // Fetch Services orders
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

  // Fetch Property bookings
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

  // Fetch Addresses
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

  // Fetch Cities (for address dialog)
  const fetchCities = async () => {
    try {
      const res = await apiClient.get(API_ROUTES.CITIES, { params: { active: true } });
      setCitiesList(res.data?.data?.cities || []);
    } catch (err) {
      console.error("Failed to load cities", err);
    }
  };

  // 1. Initial Load of orders
  useEffect(() => {
    if (customer) {
      fetchServiceOrders();
      fetchPropertyBookings();
      fetchCities();
    } else {
      setShowLoginModal(true);
    }
  }, [customer]);

  // Fetch Enquiries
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

  // Fetch Customer properties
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

  // 2. Fetch data based on tab changes (lazy loading)
  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    if (newValue === 0) {
      fetchServiceOrders();
    } else if (newValue === 1) {
      fetchAddresses();
    } else if (newValue === 2) {
      fetchEnquiries();
    } else if (newValue === 3) {
      fetchMyProperties();
    }
  };

  // 3. Edit profile action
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
        dob: newDob || null
      });
      if (res.data?.success) {
        setCustomer(res.data.data);
        setEditProfileOpen(false);
      }
    } catch (err) {
      setProfileError(err.response?.data?.message || "Failed to save profile. Please try again.");
    } finally {
      setSaveProfileLoading(false);
    }
  };

  // Address Dialog Triggers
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

  // Helper formatting routines
  const getStatusBgColor = (status) => {
    switch (status) {
      case "Pending": return "bg-amber-50 text-amber-700 border-amber-200";
      case "Accepted": return "bg-blue-50 text-blue-700 border-blue-200";
      case "In Progress": return "bg-indigo-50 text-indigo-700 border-indigo-200";
      case "Completed": return "bg-green-50 text-green-700 border-green-200";
      case "Cancelled": return "bg-red-50 text-red-700 border-red-200";
      default: return "bg-zinc-50 text-zinc-700 border-zinc-200";
    }
  };

  if (!customer) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-20 px-4 text-center">
        <Typography variant="h5" fontWeight="800" sx={{ mb: 2 }}>Authentication Required</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
          Please login to view your profile details and orders dashboard.
        </Typography>
        <Button variant="contained" onClick={() => setShowLoginModal(true)} sx={{ bgcolor: "black" }}>
          Login Now
        </Button>
      </div>
    );
  }

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex-1 w-full space-y-8">

      {/* 1. UPPER PART: User Details Display Card */}
      <Paper elevation={0} sx={{ p: 4, borderRadius: 4, border: 1, borderColor: "grey.200", bgcolor: "white" }}>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <Stack direction="row" spacing={3} alignItems="center">
            {/* User Initials Avatar */}
            <div className="w-16 h-16 rounded-full bg-zinc-900 text-white flex items-center justify-center font-extrabold text-2xl border-4 border-zinc-100 shadow-md">
              {customer.name?.[0]?.toUpperCase()}
            </div>

            <div className="space-y-1">
              <Typography variant="h5" fontWeight="900" tracking="tight" className="text-gray-900">
                {customer.name}
              </Typography>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 1, sm: 3.5 }} sx={{ mt: 0.5 }}>
                <Stack direction="row" spacing={0.8} alignItems="center" className="text-zinc-500 text-xs">
                  <PhoneIcon sx={{ fontSize: 14 }} />
                  <span className="font-semibold">{customer.phone}</span>
                </Stack>
                {customer.dob && (
                  <Stack direction="row" spacing={0.8} alignItems="center" className="text-zinc-500 text-xs">
                    <CalendarTodayIcon sx={{ fontSize: 14 }} />
                    <span className="font-semibold">
                      DOB: {new Date(customer.dob).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                    </span>
                  </Stack>
                )}
              </Stack>
            </div>
          </Stack>

          <Button
            variant="outlined"
            onClick={handleOpenEditProfile}
            startIcon={<EditIcon sx={{ fontSize: 16 }} />}
            sx={{
              borderRadius: 3.5,
              textTransform: "none",
              color: "black",
              borderColor: "grey.300",
              fontWeight: 700,
              px: 3,
              py: 1,
              "&:hover": { borderColor: "black", bgcolor: "zinc-50" }
            }}
          >
            Edit Profile
          </Button>
        </div>
      </Paper>

      {/* 2. LOWER TABS SECTIONS */}
      <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          sx={{
            "& .MuiTab-root": { fontSize: 13, fontWeight: 700, textTransform: "uppercase", px: 4 },
            "& .Mui-selected": { color: "black !important" },
            "& .MuiTabs-indicator": { backgroundColor: "black" }
          }}
        >
          <Tab icon={<LocalMallIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="My Orders" />
          <Tab icon={<HomeIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="My Addresses" />
          <Tab icon={<ForumIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="My Enquiries" />
          <Tab icon={<HomeWorkIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="My Listings" />
        </Tabs>
      </Box>

      {/* TAB CONTENT PANELS */}
      <div className="pt-2">
        {/* Tab 1: Orders (Service Orders and Property Bookings) */}
        {activeTab === 0 && (
          <div className="space-y-6">

            {/* Sub-navigation Pills */}
            <div className="flex gap-2.5 pb-2 border-b border-zinc-100">
              <button
                onClick={() => setOrderCategory("services")}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${orderCategory === "services"
                  ? "bg-black text-white"
                  : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
                  }`}
              >
                Services ({orders.length})
              </button>
              <button
                onClick={() => setOrderCategory("properties")}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${orderCategory === "properties"
                  ? "bg-black text-white"
                  : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
                  }`}
              >
                Properties ({propertyBookings.length})
              </button>
            </div>

            {orderCategory === "services" ? (
              <>
                {ordersLoading ? (
                  <div className="text-center py-16 text-zinc-500 font-semibold text-sm">
                    Loading orders...
                  </div>
                ) : orders.length === 0 ? (
                  <div className="bg-white rounded-md border border-zinc-200 text-center py-16 px-4">
                    <Typography variant="h6" fontWeight="bold">No service orders placed yet</Typography>
                    <p className="text-zinc-500 text-sm mt-1">Browse our options to hire local care professionals.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {orders.map((order) => (
                      <ServiceOrderCard key={order._id} order={order} />
                    ))}
                  </div>
                )}
              </>
            ) : (
              <>
                {propertyBookingsLoading ? (
                  <div className="text-center py-16 text-zinc-500 font-semibold text-sm">
                    Loading bookings...
                  </div>
                ) : propertyBookings.length === 0 ? (
                  <div className="bg-white rounded-md border border-zinc-200 text-center py-16 px-4">
                    <Typography variant="h6" fontWeight="bold">No property bookings yet</Typography>
                    <p className="text-zinc-500 text-sm mt-1">Book properties by paying token amounts to reserve them.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {propertyBookings.map((booking) => (
                      <Paper
                        key={booking._id}
                        elevation={0}
                        sx={{ p: 3, borderRadius: 3, border: 1, borderColor: "grey.200", bgcolor: "white" }}
                      >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                          {/* Left: Booking Details */}
                          <div className="space-y-4 md:border-r md:border-zinc-100 md:pr-6 flex flex-col justify-between">
                            <div className="space-y-3">
                              <div>
                                <span className="text-[10px] text-zinc-400 font-bold block">BOOKING ID</span>
                                <span className="font-mono text-sm font-black text-zinc-800">{booking.bookingId}</span>
                              </div>

                              <div>
                                <span className="text-[10px] text-zinc-400 font-bold block">BOOKED ON</span>
                                <span className="text-xs font-semibold text-zinc-700">
                                  {new Date(booking.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })} at {new Date(booking.createdAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
                                </span>
                              </div>

                              <div className="h-[1px] bg-zinc-100 w-full" />

                              <div className="space-y-1.5">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs text-zinc-400 font-bold">Payment Status:</span>
                                  <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${booking.paymentStatus === "Paid"
                                    ? "bg-green-50 text-green-700 border-green-200"
                                    : booking.paymentStatus === "Failed"
                                      ? "bg-red-50 text-red-700 border-red-200"
                                      : "bg-amber-50 text-amber-700 border-amber-200"
                                    }`}>
                                    {booking.paymentStatus}
                                  </span>
                                </div>
                                {booking.paymentDetails?.razorpayPaymentId && (
                                  <div className="text-[11px] text-zinc-500">
                                    Payment ID: <span className="font-mono font-semibold text-zinc-700">{booking.paymentDetails.razorpayPaymentId}</span>
                                  </div>
                                )}
                                {booking.paymentDetails?.paidAt && (
                                  <div className="text-[11px] text-zinc-500">
                                    Paid On: <span className="font-semibold text-zinc-700">{new Date(booking.paymentDetails.paidAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })} at {new Date(booking.paymentDetails.paidAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}</span>
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="pt-3 border-t border-zinc-100 flex justify-between items-center w-full">
                              <span className="text-sm font-bold text-zinc-800">Token Amount Paid</span>
                              <span className="text-lg font-black text-zinc-950">₹{booking.amount?.toLocaleString("en-IN")}</span>
                            </div>
                          </div>

                          {/* Right: Property Details */}
                          <div className="flex flex-col justify-between">
                            <div className="space-y-3">
                              <span className="text-[10px] text-zinc-400 font-bold block">PROPERTY RESERVED</span>
                              {booking.property ? (
                                <div className="flex gap-4 p-3 bg-zinc-50 rounded-xl border border-zinc-150">
                                  {booking.property.images && booking.property.images.length > 0 && (
                                    <img
                                      src={booking.property.images[0]}
                                      alt={booking.property.title}
                                      className="w-20 h-20 object-cover rounded-lg border border-zinc-200 shrink-0"
                                    />
                                  )}
                                  <div className="space-y-1 min-w-0">
                                    <Link
                                      href={`/properties/${booking.property.slug}`}
                                      className="font-bold text-sm text-zinc-900 hover:text-black line-clamp-2 leading-snug"
                                    >
                                      {booking.property.title}
                                    </Link>
                                    <p className="text-xs font-semibold text-zinc-850">
                                      Total Price: ₹{booking.property.price?.toLocaleString("en-IN") || "Contact"}
                                    </p>
                                    <span className="inline-block text-[9px] font-extrabold uppercase px-2 py-0.5 rounded bg-zinc-250 text-zinc-700">
                                      For {booking.property.listingType}
                                    </span>
                                  </div>
                                </div>
                              ) : (
                                <p className="text-xs text-zinc-500 italic">Property details unavailable</p>
                              )}
                            </div>
                          </div>

                        </div>
                      </Paper>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Tab 2: Addresses */}
        {activeTab === 1 && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Saved Addresses</h3>
                <p className="text-zinc-500 text-xs mt-0.5">Manage delivery addresses for service executions.</p>
              </div>
              <Button
                variant="contained"
                onClick={() => handleOpenAddressDialog(null)}
                startIcon={<AddIcon />}
                sx={{ bgcolor: "black", textTransform: "none", borderRadius: 3, "&:hover": { bgcolor: "zinc-900" } }}
              >
                Add Address
              </Button>
            </div>

            <Divider />

            {addressesLoading ? (
              <div className="text-center py-12 text-zinc-500 font-semibold text-sm">
                Loading addresses...
              </div>
            ) : addresses.length === 0 ? (
              <div className="bg-white rounded-md border border-zinc-200 text-center py-16 px-4">
                <Typography variant="h6" fontWeight="bold">No saved addresses</Typography>
                <p className="text-zinc-500 text-sm mt-1">Add an address to start booking services.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {addresses.map((addr) => (
                  <Paper
                    key={addr._id}
                    elevation={0}
                    sx={{ p: 3, border: 1, borderColor: "grey.200", borderRadius: 3, bgcolor: "white", position: "relative" }}
                  >
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-zinc-200 text-zinc-800">
                        {addr.addressType}
                      </span>
                      {addr.isDefault && (
                        <span className="text-[10px] font-bold text-zinc-400">DEFAULT</span>
                      )}
                    </Stack>

                    <Typography variant="body2" fontWeight="700" color="text.primary" sx={{ pr: 8 }}>
                      {addr.addressLine}
                    </Typography>
                    {addr.landmark && (
                      <Typography variant="caption" color="text.secondary" display="block">
                        Landmark: {addr.landmark}
                      </Typography>
                    )}
                    <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
                      {addr.city?.name || "Local"}, {addr.state} - {addr.pincode}
                    </Typography>

                    {/* Address Edit & Delete buttons */}
                    <div className="absolute top-3 right-3 flex gap-0.5">
                      <IconButton
                        size="small"
                        onClick={() => handleOpenAddressDialog(addr)}
                      >
                        <EditIcon fontSize="small" sx={{ fontSize: 16 }} />
                      </IconButton>
                      <IconButton size="small" onClick={() => handleDeleteAddress(addr._id)} color="error">
                        <DeleteIcon fontSize="small" sx={{ fontSize: 16 }} />
                      </IconButton>
                    </div>
                  </Paper>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Enquiries */}
        {activeTab === 2 && (
          <div className="space-y-6">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Submitted Property Enquiries</h3>
                <p className="text-zinc-500 text-xs mt-0.5">Track follow-up status for your requested properties.</p>
              </div>
            </div>

            {enquiriesLoading ? (
              <div className="text-center py-16 text-zinc-500 font-semibold text-sm">
                Loading enquiries...
              </div>
            ) : enquiries.length === 0 ? (
              <div className="bg-white rounded-xl border border-zinc-200 text-center py-16 px-4">
                <span className="text-4xl">💬</span>
                <h4 className="text-base font-bold text-gray-900 mt-3">No enquiries submitted yet</h4>
                <p className="text-zinc-500 text-sm mt-1 max-w-sm mx-auto">
                  Browse our active properties to send details request inquiries or schedule call bookings.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {enquiries.map((enq) => {
                  const propertyTitle = enq.property?.title || "Property Details";
                  const urgencyLabel = enq.urgency || "Immediate";
                  const dateStr = enq.createdAt ? new Date(enq.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }) : "-";
                  const typeLabel = enq.enquiryType || "Enquiry";

                  // Status colors mapping
                  let statusBg = "bg-amber-50 text-amber-700 border-amber-200";
                  if (enq.status === "Booked" || enq.status === "Contacted") {
                    statusBg = "bg-green-50 text-green-700 border-green-200";
                  } else if (enq.status === "Cancelled") {
                    statusBg = "bg-red-50 text-red-700 border-red-200";
                  } else if (enq.status === "In Progress") {
                    statusBg = "bg-blue-50 text-blue-700 border-blue-200";
                  }

                  return (
                    <Paper
                      key={enq._id}
                      elevation={0}
                      sx={{ p: 3, borderRadius: 3, border: 1, borderColor: "grey.200", bgcolor: "white" }}
                    >
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-zinc-100 text-zinc-600 border border-zinc-200">
                              {typeLabel}
                            </span>
                            <span className="text-xs text-zinc-400 font-bold">{dateStr}</span>
                          </div>

                          <h4 className="font-extrabold text-zinc-900 text-base mt-1.5">
                            {propertyTitle}
                          </h4>

                          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-xs text-zinc-500">
                            <span>📍 City: <strong className="text-zinc-800">{enq.city?.name || "Local Area"}</strong></span>
                            <span>⚡ Urgency: <strong className="text-zinc-800">{urgencyLabel}</strong></span>
                            {enq.keyman && (
                              <span>👤 Manager: <strong className="text-zinc-800">{enq.keyman.name} ({enq.keyman.phoneNo})</strong></span>
                            )}
                          </div>

                          {enq.notes && (
                            <p className="text-xs text-zinc-500 bg-zinc-50 p-2.5 rounded-lg mt-3 border border-zinc-100 italic">
                              " {enq.notes} "
                            </p>
                          )}
                        </div>

                        <div className="text-right shrink-0 flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-start w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-zinc-100 gap-2">
                          <span className={`text-xs font-bold px-3 py-1 rounded-full border ${statusBg}`}>
                            {enq.status}
                          </span>
                        </div>
                      </div>
                    </Paper>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: My Listings */}
        {activeTab === 3 && (
          <div className="space-y-6">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900">My Property Listings</h3>
                <p className="text-zinc-500 text-xs mt-0.5">Track status and review details of your posted properties.</p>
              </div>
              <Button
                variant="contained"
                onClick={() => router.push("/post-property")}
                startIcon={<AddIcon />}
                sx={{ bgcolor: "black", textTransform: "none", borderRadius: 3, "&:hover": { bgcolor: "zinc-900" } }}
              >
                Post New Property
              </Button>
            </div>

            {myPropertiesLoading ? (
              <div className="text-center py-16 text-zinc-500 font-semibold text-sm">
                Loading listings...
              </div>
            ) : myProperties.length === 0 ? (
              <div className="bg-white rounded-xl border border-zinc-200 text-center py-16 px-4">
                <span className="text-4xl">🏢</span>
                <h4 className="text-base font-bold text-gray-900 mt-3">No listings submitted yet</h4>
                <p className="text-zinc-500 text-sm mt-1 max-w-sm mx-auto">
                  You haven't listed any properties for sale or rent yet. Post a property to find buyers/tenants.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {myProperties.map((prop) => {
                  const image = prop.images && prop.images.length > 0 ? prop.images[0] : "/hero_bg.png";
                  const dateStr = prop.createdAt ? new Date(prop.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }) : "-";

                  // Approval Status classes
                  let approvalBg = "bg-amber-50 text-amber-700 border-amber-200";
                  if (prop.status === "Approved") approvalBg = "bg-green-50 text-green-700 border-green-200";
                  else if (prop.status === "Rejected") approvalBg = "bg-red-50 text-red-700 border-red-200";

                  // Booking Status classes
                  let bookingBg = "bg-green-500 text-white";
                  if (prop.bookingStatus === "Reserved") bookingBg = "bg-amber-600 text-white";
                  else if (prop.bookingStatus === "Booked") bookingBg = "bg-blue-600 text-white";

                  return (
                    <Paper
                      key={prop._id}
                      elevation={0}
                      sx={{ p: 3, borderRadius: 3, border: 1, borderColor: "grey.200", bgcolor: "white" }}
                    >
                      <div className="flex flex-col md:flex-row gap-5">

                        {/* Image */}
                        <div className="w-full md:w-48 h-36 relative rounded-xl overflow-hidden border border-zinc-200 shrink-0">
                          <img
                            src={image}
                            alt={prop.title}
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute top-2 left-2 text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-zinc-950/80 text-white backdrop-blur-sm">
                            For {prop.listingType}
                          </span>
                        </div>

                        {/* Details */}
                        <div className="flex-1 flex flex-col justify-between min-w-0">
                          <div className="space-y-2">
                            <div className="flex flex-wrap gap-2 items-center">
                              <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${approvalBg}`}>
                                Approval: {prop.status || "Pending"}
                              </span>
                              <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${bookingBg}`}>
                                {prop.bookingStatus || "Available"}
                              </span>
                              <span className="text-[11px] text-zinc-450 font-medium ml-auto">{dateStr}</span>
                            </div>

                            <Link
                              href={`/properties/${prop.slug}`}
                              className="block font-extrabold text-zinc-900 text-lg hover:text-black line-clamp-1 leading-snug mt-1"
                            >
                              {prop.title}
                            </Link>

                            <p className="text-zinc-500 text-xs font-semibold">
                              📍 {prop.locality?.name || "Locality"}{prop.city?.name ? `, ${prop.city.name}` : ""}
                            </p>

                            <div className="flex items-center gap-4 text-xs text-zinc-500 mt-2">
                              <span>📐 Size: <strong className="text-zinc-800">{prop.areaValue} {prop.areaUnit}</strong></span>
                              {prop.propertyType && (
                                <span>🏢 Type: <strong className="text-zinc-800">{prop.propertyType}</strong></span>
                              )}
                            </div>
                          </div>

                          <div className="flex justify-between items-center mt-4 pt-3 border-t border-zinc-100">
                            <span className="text-xs text-zinc-400 font-bold">LISTING PRICE</span>
                            <span className="text-lg font-black text-zinc-950 font-sans">₹{prop.price?.toLocaleString("en-IN")}</span>
                          </div>

                        </div>

                      </div>
                    </Paper>
                  );
                })}
              </div>
            )}
          </div>
        )}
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
                InputLabelProps={{ shrink: true }}
                value={newDob}
                onChange={(e) => setNewDob(e.target.value)}
                size="small"
                fullWidth
              />
            </Stack>
          </DialogContent>

          <DialogActions sx={{ p: 3, gap: 1 }}>
            <Button onClick={() => setEditProfileOpen(false)} variant="outlined" disabled={saveProfileLoading}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={saveProfileLoading} sx={{ bgcolor: "black", "&:hover": { bgcolor: "grey.850" } }}>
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

              {/* Address Line */}
              <TextField
                label="Flat/House No, Building, Road"
                required
                value={addressLine}
                onChange={(e) => setAddressLine(e.target.value)}
                size="small"
                fullWidth
              />

              {/* Landmark */}
              <TextField
                label="Landmark (Optional)"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                size="small"
                fullWidth
              />

              {/* City Selection */}
              <FormControl size="small" fullWidth required>
                <FormLabel sx={{ mb: 1, fontSize: 12, fontWeight: 700 }}>City</FormLabel>
                <Select
                  value={cityVal}
                  onChange={(e) => setCityVal(e.target.value)}
                  displayEmpty
                >
                  <MenuItem value="" disabled>Select City</MenuItem>
                  {citiesList.map((c) => (
                    <MenuItem key={c._id} value={c._id}>{c.name}</MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* State & Pincode Row */}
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

              {/* Address Type Enum */}
              <FormControl component="fieldset">
                <FormLabel component="legend" sx={{ fontSize: 12, fontWeight: 700 }}>Address Type</FormLabel>
                <RadioGroup
                  row
                  value={addressType}
                  onChange={(e) => setAddressType(e.target.value)}
                >
                  <FormControlLabel value="Home" control={<Radio color="default" />} label="Home" />
                  <FormControlLabel value="Office" control={<Radio color="default" />} label="Office" />
                  <FormControlLabel value="Other" control={<Radio color="default" />} label="Other" />
                </RadioGroup>
              </FormControl>
            </Stack>
          </DialogContent>

          <DialogActions sx={{ p: 3, gap: 1 }}>
            <Button onClick={() => setAddressDialogOpen(false)} variant="outlined" disabled={savingAddress}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={savingAddress} sx={{ bgcolor: "black", "&:hover": { bgcolor: "grey.800" } }}>
              {savingAddress ? "Saving..." : "Save Address"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </div>
  );
}
