"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthContext";
import { useCart } from "@/components/CartContext";
import { useLocation } from "@/components/LocationContext";
import apiClient, { API_ROUTES } from "@/lib/api";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Typography,
  Stack,
  IconButton,
  Box,
  Divider,
  MenuItem,
  Select
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import CheckCircle from "@mui/icons-material/CheckCircle";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";

export default function ServicesCheckoutPage() {
  const router = useRouter();
  const { customer, showLoginModal, setShowLoginModal } = useAuth();
  const { cartItems, clearCart } = useCart();
  const { selectedCity } = useLocation();

  // Addresses & Dialog states
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [addressDialogOpen, setAddressDialogOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [citiesList, setCitiesList] = useState([]);

  // Form Field states for Address Dialog
  const [addressLine, setAddressLine] = useState("");
  const [landmark, setLandmark] = useState("");
  const [cityVal, setCityVal] = useState("");
  const [stateVal, setStateVal] = useState("");
  const [pincodeVal, setPincodeVal] = useState("");
  const [addressType, setAddressType] = useState("Home");
  const [formError, setFormError] = useState("");
  const [savingAddress, setSavingAddress] = useState(false);

  // Checkout order states
  const [placingOrder, setPlacingOrder] = useState(false);
  const [createdOrder, setCreatedOrder] = useState(null);
  const [orderSuccessOpen, setOrderSuccessOpen] = useState(false);

  const servicesInCart = cartItems.filter((i) => i.type === "service");
  const subtotal = servicesInCart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const total = subtotal; // Can add tax logic later

  // 1. Redirect if not logged in
  useEffect(() => {
    if (!customer) {
      setShowLoginModal(true);
    }
  }, [customer]);

  // 2. Fetch Customer Addresses & Cities
  const fetchAddresses = async () => {
    try {
      const res = await apiClient.get(API_ROUTES.CUSTOMER_ADDRESSES);
      const data = res.data?.data || [];
      setAddresses(data);
      
      // Auto select default address
      const def = data.find((a) => a.isDefault);
      if (def) {
        setSelectedAddressId(def._id);
      } else if (data.length > 0) {
        setSelectedAddressId(data[0]._id);
      }
    } catch (err) {
      console.error("Failed to load customer addresses", err);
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

  useEffect(() => {
    if (customer) {
      fetchAddresses();
      fetchCities();
    }
  }, [customer]);

  // 3. Open Address Dialog for Create/Edit
  const handleOpenAddressDialog = (addr = null) => {
    setFormError("");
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

  // 4. Submit Address Form
  const handleSaveAddress = async (e) => {
    e.preventDefault();
    setFormError("");
    setSavingAddress(true);

    if (!addressLine || !cityVal || !stateVal || !pincodeVal) {
      setFormError("Please fill in all required fields.");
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
        isDefault: addresses.length === 0, // auto default if first address
      };

      if (editingAddress) {
        await apiClient.put(`${API_ROUTES.CUSTOMER_ADDRESSES}/${editingAddress._id}`, payload);
      } else {
        await apiClient.post(API_ROUTES.CUSTOMER_ADDRESSES, payload);
      }

      await fetchAddresses();
      setAddressDialogOpen(false);
    } catch (err) {
      setFormError(err.response?.data?.message || "Failed to save address. Please try again.");
    } finally {
      setSavingAddress(false);
    }
  };

  // 5. Delete Address
  const handleDeleteAddress = async (id, event) => {
    event.stopPropagation(); // Avoid triggering radio select
    if (!confirm("Are you sure you want to delete this address?")) return;
    try {
      await apiClient.delete(`${API_ROUTES.CUSTOMER_ADDRESSES}/${id}`);
      await fetchAddresses();
    } catch (err) {
      console.error("Failed to delete address", err);
    }
  };

  // Helper to dynamically load Razorpay checkout script
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  // 6. Confirm Booking & Create Order with Razorpay Payment
  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      alert("Please select a service address to proceed.");
      return;
    }

    setPlacingOrder(true);
    try {
      const isLoaded = await loadRazorpayScript();
      if (!isLoaded) {
        alert("Failed to load payment gateway script. Please check your internet connection.");
        setPlacingOrder(false);
        return;
      }

      const orderPayload = {
        items: servicesInCart.map((i) => ({
          serviceId: i.serviceId,
          quantity: i.quantity,
        })),
        addressId: selectedAddressId,
        cityId: selectedCity?._id,
      };

      const res = await apiClient.post(API_ROUTES.SERVICE_ORDERS, orderPayload);
      if (res.data?.success && res.data?.data) {
        const { order, razorpayOrder } = res.data.data;

        const options = {
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "rzp_test_TLHNwYt7i5Fub0",
          amount: razorpayOrder.amount,
          currency: razorpayOrder.currency,
          name: "Estind",
          description: "Service Order Booking",
          order_id: razorpayOrder.id,
          handler: async function (response) {
            setPlacingOrder(true);
            try {
              // Verify payment on the backend
              const verifyRes = await apiClient.post(`${API_ROUTES.SERVICE_ORDERS}/verify`, {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                orderId: order._id,
              });
              if (verifyRes.data?.success) {
                setCreatedOrder(verifyRes.data.data);
                clearCart();
                setOrderSuccessOpen(true);
              } else {
                alert("Payment verification failed. Please try again.");
              }
            } catch (err) {
              alert(err.response?.data?.message || "Payment verification failed. Please contact support.");
            } finally {
              setPlacingOrder(false);
            }
          },
          prefill: {
            name: customer.name,
            contact: customer.phone,
          },
          theme: {
            color: "#000000",
          },
          modal: {
            ondismiss: function () {
              setPlacingOrder(false);
            }
          }
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to place order. Please try again.");
      setPlacingOrder(false);
    }
  };

  const handleCloseSuccess = () => {
    setOrderSuccessOpen(false);
    router.push("/profile");
  };

  if (!customer) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-20 px-4 text-center">
        <Typography variant="h5" fontWeight="800" sx={{ mb: 2 }}>Authentication Required</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
          Please login to view checkout page and manage your bookings.
        </Typography>
        <Button variant="contained" onClick={() => setShowLoginModal(true)} sx={{ bgcolor: "black" }}>
          Login Now
        </Button>
      </div>
    );
  }

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex-1 w-full">
      <div className="mb-10">
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Checkout</h1>
        <p className="text-gray-500 text-sm mt-1">Review your details and place your order</p>
      </div>

      {servicesInCart.length === 0 ? (
        <div className="bg-white rounded-md p-8 border border-zinc-200 text-center py-16">
          <Typography variant="h6" fontWeight="bold">Your cart is empty</Typography>
          <p className="text-gray-500 text-sm mt-1">Please add service packages first.</p>
          <Button variant="contained" onClick={() => router.push("/services")} sx={{ mt: 3, bgcolor: "black" }}>
            View Services
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT COLUMN: Customer & Addresses CRUD */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* User Profile Info Card */}
            <div className="bg-white rounded-md p-6 border border-zinc-200 space-y-4">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                👤 Contact Information
              </h2>
              <div className="h-[1px] bg-zinc-200 w-full" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-400 block text-xs uppercase font-bold">Full Name</span>
                  <span className="text-zinc-900 font-semibold">{customer.name}</span>
                </div>
                <div>
                  <span className="text-gray-400 block text-xs uppercase font-bold">Mobile Number</span>
                  <span className="text-zinc-900 font-semibold">{customer.phone}</span>
                </div>
              </div>
            </div>

            {/* Address Selection Card */}
            <div className="bg-white rounded-md p-6 border border-zinc-200 space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  📍 Service Address
                </h2>
                <Button
                  size="small"
                  onClick={() => handleOpenAddressDialog(null)}
                  startIcon={<AddIcon />}
                  sx={{ color: "black", border: 1, borderColor: "zinc-300", "&:hover": { bgcolor: "zinc-50" } }}
                >
                  Add Address
                </Button>
              </div>
              <Divider />

              {addresses.length === 0 ? (
                <div className="text-center py-8 text-zinc-500 text-sm border border-dashed border-zinc-200 rounded-xl p-4">
                  No service address added yet. Please add an address to book.
                </div>
              ) : (
                <FormControl component="fieldset" className="w-full">
                  <RadioGroup
                    value={selectedAddressId}
                    onChange={(e) => setSelectedAddressId(e.target.value)}
                    className="space-y-3"
                  >
                    {addresses.map((addr) => (
                      <div
                        key={addr._id}
                        onClick={() => setSelectedAddressId(addr._id)}
                        className={`p-4 rounded-xl border transition-all duration-200 flex items-start gap-3 cursor-pointer ${
                          selectedAddressId === addr._id
                            ? "border-black bg-zinc-50/50"
                            : "border-zinc-200 hover:border-zinc-300"
                        }`}
                      >
                        <FormControlLabel
                          value={addr._id}
                          control={<Radio color="default" sx={{ p: 0.5 }} />}
                          label=""
                          sx={{ m: 0 }}
                        />
                        <div className="flex-1 space-y-1">
                          <Stack direction="row" spacing={1} alignItems="center">
                            <span className="text-xs font-bold uppercase px-2 py-0.5 rounded bg-zinc-200 text-zinc-800">
                              {addr.addressType}
                            </span>
                            {addr.isDefault && (
                              <span className="text-[10px] font-bold text-zinc-400">DEFAULT</span>
                            )}
                          </Stack>
                          <Typography variant="body2" sx={{ fontWeight: 600, color: "grey.800" }}>
                            {addr.addressLine}
                          </Typography>
                          {addr.landmark && (
                            <Typography variant="caption" color="text.secondary" display="block">
                              Landmark: {addr.landmark}
                            </Typography>
                          )}
                          <Typography variant="caption" color="text.secondary" display="block">
                            {addr.city?.name || "Local"}, {addr.state} - {addr.pincode}
                          </Typography>
                        </div>

                        {/* Address Actions */}
                        <Stack direction="row" spacing={0.5}>
                          <IconButton
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenAddressDialog(addr);
                            }}
                          >
                            <EditIcon fontSize="small" sx={{ fontSize: 16 }} />
                          </IconButton>
                          <IconButton size="small" onClick={(e) => handleDeleteAddress(addr._id, e)} color="error">
                            <DeleteIcon fontSize="small" sx={{ fontSize: 16 }} />
                          </IconButton>
                        </Stack>
                      </div>
                    ))}
                  </RadioGroup>
                </FormControl>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: Cart Summary & Bill */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-md p-6 border border-zinc-200 space-y-5">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <ShoppingBagIcon /> Order Summary
              </h2>
              <div className="h-[1px] bg-zinc-200 w-full" />

              {/* Items List */}
              <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1">
                {servicesInCart.map((item) => (
                  <div key={item.serviceId} className="flex gap-3 items-center">
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-12 h-12 rounded object-cover border border-zinc-200"
                      />
                    )}
                    <div className="flex-1">
                      <h4 className="text-sm font-bold text-gray-900 line-clamp-2">
                        {item.name}
                      </h4>
                    </div>
                    <span className="text-sm font-extrabold text-zinc-950">
                      ₹{item.price}
                    </span>
                  </div>
                ))}
              </div>

              <div className="h-[1px] bg-zinc-200 w-full" />

              {/* Totals */}
              <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-150 flex justify-between items-center w-full">
                <span className="text-sm font-semibold text-zinc-600">Subtotal</span>
                <span className="text-lg font-extrabold text-zinc-900">₹{subtotal}</span>
              </div>

              <Button
                variant="contained"
                fullWidth
                disabled={placingOrder || !selectedAddressId}
                onClick={handlePlaceOrder}
                sx={{
                  py: 1.75,
                  borderRadius: 4,
                  bgcolor: "black",
                  fontWeight: 800,
                  textTransform: "none",
                  boxShadow: "none",
                  fontSize: "0.95rem",
                  "&:hover": { bgcolor: "grey.900", boxShadow: "none" },
                }}
              >
                {placingOrder ? "Placing Order..." : "Confirm & Place Order"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* DIALOG: Add / Edit Address */}
      <Dialog open={addressDialogOpen} onClose={() => setAddressDialogOpen(false)} maxWidth="sm" fullWidth>
        <form onSubmit={handleSaveAddress}>
          <DialogTitle fontWeight="bold">
            {editingAddress ? "Edit Service Address" : "Add Service Address"}
          </DialogTitle>

          <DialogContent dividers>
            <Stack spacing={3}>
              {formError && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-semibold rounded-xl p-3 text-center">
                  {formError}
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

      {/* DIALOG: Order Confirmation Success */}
      <Dialog open={orderSuccessOpen} onClose={handleCloseSuccess} maxWidth="xs" fullWidth>
        <DialogContent sx={{ textAlign: "center", py: 5, px: 3 }}>
          <CheckCircle color="success" sx={{ fontSize: 64, mb: 2 }} />
          <Typography variant="h5" fontWeight="800" tracking="tight" gutterBottom>
            Order Placed successfully!
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
            Your service order has been successfully generated. We will notify you once a local care professional is assigned.
          </Typography>

          {createdOrder && (
            <Box sx={{ p: 2, bg: "zinc.50", border: 1, borderColor: "grey.200", borderRadius: 3, mb: 4, fontFamily: "monospace", fontSize: 14, fontWeight: 700 }}>
              ID: {createdOrder.orderId}
            </Box>
          )}

          <Button
            variant="contained"
            fullWidth
            onClick={handleCloseSuccess}
            sx={{ py: 1.5, borderRadius: 4, bgcolor: "black" }}
          >
            Continue Browsing
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
