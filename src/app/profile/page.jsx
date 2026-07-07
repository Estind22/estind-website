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

export default function CustomerProfilePage() {
  const router = useRouter();
  const { customer, setCustomer, showLoginModal, setShowLoginModal } = useAuth();
  const { selectedCity } = useLocation();
  
  // Profile tab selection state
  const [activeTab, setActiveTab] = useState(0); // 0: My Orders, 1: My Addresses, 2: My Enquiries
  
  // Enquiries states
  const [enquiries, setEnquiries] = useState([]);
  const [enquiriesLoading, setEnquiriesLoading] = useState(false);

  // Orders Sub-sidebar category state
  const [orderCategory, setOrderCategory] = useState("services"); // "services" | "properties" | "rent"

  // Data states
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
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

  // 2. Fetch data based on tab changes (lazy loading)
  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    if (newValue === 0) {
      fetchServiceOrders();
    } else if (newValue === 1) {
      fetchAddresses();
    } else if (newValue === 2) {
      fetchEnquiries();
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
        </Tabs>
      </Box>

      {/* TAB CONTENT PANELS */}
      <div className="pt-2">
        {/* Tab 1: Orders (Nested Subcategory sidebar layout) */}
        {activeTab === 0 && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            
            {/* Sidebar Menu */}
            <div className="md:col-span-3 space-y-1.5">
              <button
                onClick={() => setOrderCategory("services")}
                className={`w-full text-left px-4 py-3 rounded-xl font-bold text-sm transition flex items-center justify-between ${
                  orderCategory === "services" ? "bg-black text-white" : "bg-white text-zinc-600 hover:bg-zinc-100 border border-zinc-200"
                }`}
              >
                <span>Services</span>
                <ArrowForwardIosIcon sx={{ fontSize: 10, opacity: 0.6 }} />
              </button>
              <button
                onClick={() => setOrderCategory("properties")}
                className={`w-full text-left px-4 py-3 rounded-xl font-bold text-sm transition flex items-center justify-between ${
                  orderCategory === "properties" ? "bg-black text-white" : "bg-white text-zinc-600 hover:bg-zinc-100 border border-zinc-200"
                }`}
              >
                <span>Properties</span>
                <ArrowForwardIosIcon sx={{ fontSize: 10, opacity: 0.6 }} />
              </button>
              <button
                onClick={() => setOrderCategory("rent")}
                className={`w-full text-left px-4 py-3 rounded-xl font-bold text-sm transition flex items-center justify-between ${
                  orderCategory === "rent" ? "bg-black text-white" : "bg-white text-zinc-600 hover:bg-zinc-100 border border-zinc-200"
                }`}
              >
                <span>Rent</span>
                <ArrowForwardIosIcon sx={{ fontSize: 10, opacity: 0.6 }} />
              </button>
            </div>

            {/* Orders Listing area */}
            <div className="md:col-span-9 space-y-5">
              {orderCategory === "services" && (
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
                        <Paper
                          key={order._id}
                          elevation={0}
                          sx={{ p: 3, borderRadius: 3, border: 1, borderColor: "grey.200", bgcolor: "white" }}
                        >
                          {/* Order Card Header */}
                          <div className="flex flex-wrap justify-between items-center gap-3 pb-3 border-b border-zinc-100">
                            <div>
                              <span className="text-[10px] text-zinc-400 font-bold block">ORDER NUMBER</span>
                              <span className="font-mono text-sm font-black text-zinc-800">{order.orderId}</span>
                            </div>
                            <div className="text-right">
                              <span className="text-[10px] text-zinc-400 font-bold block">BOOKED ON</span>
                              <span className="text-xs font-bold text-zinc-700">
                                {new Date(order.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
                              </span>
                            </div>
                          </div>

                          {/* Nested Items List */}
                          <div className="py-4 space-y-4">
                            {order.items?.map((item) => (
                              <div key={item._id} className="flex justify-between items-start gap-4">
                                <div className="space-y-0.5">
                                  <Typography variant="body2" fontWeight="700" color="text.primary">
                                    {item.service?.name || "Service Package"}
                                  </Typography>
                                  <Typography variant="caption" color="text.secondary" display="block">
                                    Price Snapshot: ₹{item.priceAtBooking}
                                  </Typography>
                                </div>
                                <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${getStatusBgColor(item.orderStatus)}`}>
                                  {item.orderStatus}
                                </span>
                              </div>
                            ))}
                          </div>

                          <Divider />

                          {/* Order Footer Summary */}
                          <div className="pt-3 flex justify-between items-center">
                            <div>
                              <span className="text-xs text-zinc-400 font-bold">Payment Status:</span>
                              <span className="ml-1 text-xs font-extrabold text-zinc-700">{order.paymentStatus}</span>
                            </div>
                            <Typography variant="body2" fontWeight="950">
                              Total Paid: ₹{order.total}
                            </Typography>
                          </div>
                        </Paper>
                      ))}
                    </div>
                  )}
                </>
              )}

              {orderCategory === "properties" && (
                <div className="bg-white rounded-md border border-zinc-200 text-center py-16 px-4">
                  <Typography variant="h6" fontWeight="bold">No properties booked</Typography>
                  <p className="text-zinc-500 text-sm mt-1">Browse buy listings to book property token amounts.</p>
                </div>
              )}

              {orderCategory === "rent" && (
                <div className="bg-white rounded-md border border-zinc-200 text-center py-16 px-4">
                  <Typography variant="h6" fontWeight="bold">No agreements found</Typography>
                  <p className="text-zinc-500 text-sm mt-1">Rent listings require agreement completions to show here.</p>
                </div>
              )}
            </div>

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
