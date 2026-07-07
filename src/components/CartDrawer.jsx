"use client";

import React, { useState } from "react";
import { Drawer, Box, Tabs, Tab, Typography, IconButton, Stack, Button, Divider } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/Delete";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import { useRouter } from "next/navigation";
import { useCart } from "./CartContext";

export default function CartDrawer() {
  const router = useRouter();
  const { cartItems, cartOpen, setCartOpen, removeFromCart } = useCart();
  const [tabValue, setTabValue] = useState(0); // 0: Services, 1: Properties, 2: Rent

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const servicesInCart = cartItems.filter((item) => item.type === "service");
  const subtotal = servicesInCart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  return (
    <Drawer
      anchor="right"
      open={cartOpen}
      onClose={() => setCartOpen(false)}
      PaperProps={{
        sx: {
          width: { xs: "100%", sm: 420 },
          display: "flex",
          flexDirection: "column",
          borderTopLeftRadius: { xs: 0, sm: 24 },
          borderBottomLeftRadius: { xs: 0, sm: 24 },
          boxShadow: -10,
        },
      }}
    >
      {/* Header */}
      <Box sx={{ p: 3, display: "flex", justifyContent: "between", alignItems: "center", bgcolor: "#030712", color: "white" }}>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <ShoppingBagIcon sx={{ color: "grey.400" }} />
          <Box>
            <Typography variant="h6" fontWeight="800" sx={{ letterSpacing: "-0.02em" }}>My Cart</Typography>
            <Typography variant="caption" sx={{ color: "grey.400" }}>Manage your bookings</Typography>
          </Box>
        </Stack>
        <IconButton onClick={() => setCartOpen(false)} sx={{ color: "white", ml: "auto" }}>
          <CloseIcon />
        </IconButton>
      </Box>

      {/* Tabs Menu */}
      <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          variant="fullWidth"
          sx={{
            "& .MuiTab-root": { fontSize: 12, fontWeight: 700, textTransform: "uppercase", color: "text.secondary" },
            "& .Mui-selected": { color: "black !important" },
            "& .MuiTabs-indicator": { backgroundColor: "black" },
          }}
        >
          <Tab label={`Services (${servicesInCart.length})`} />
          <Tab label="Properties" />
          <Tab label="Rent" />
        </Tabs>
      </Box>

      {/* Tab Panels content */}
      <Box sx={{ flex: 1, overflowY: "auto", p: 3 }}>
        {tabValue === 0 && (
          <Box sx={{ height: "100%" }}>
            {servicesInCart.length === 0 ? (
              <Stack alignItems="center" justifyContent="center" sx={{ height: "70%", textAlign: "center" }}>
                <Typography sx={{ fontSize: 44, mb: 1 }}>🛒</Typography>
                <Typography variant="subtitle1" fontWeight="700" color="text.primary">Your cart is empty</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, px: 4 }}>
                  Browse our range of home care services to add packages here.
                </Typography>
              </Stack>
            ) : (
              <Stack spacing={2.5}>
                {servicesInCart.map((item) => (
                  <Stack
                    key={item.serviceId}
                    direction="row"
                    spacing={2}
                    alignItems="center"
                    sx={{ p: 2, border: 1, borderColor: "grey.200", borderRadius: 4, bgcolor: "grey.50" }}
                  >
                    {item.image && (
                      <Box
                        component="img"
                        src={item.image}
                        alt={item.name}
                        sx={{ width: 64, height: 64, borderRadius: 3, objectFit: "cover", border: 1, borderColor: "grey.200" }}
                      />
                    )}
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="body2" fontWeight="700" color="text.primary">
                        {item.name}
                      </Typography>
                      <Typography variant="subtitle2" fontWeight="900" color="text.primary" sx={{ mt: 0.5 }}>
                        ₹{item.price}
                      </Typography>
                    </Box>

                    {/* Delete item */}
                    <IconButton onClick={() => removeFromCart(item.serviceId)} color="error" size="small" sx={{ alignSelf: "flex-start" }}>
                      <DeleteIcon sx={{ fontSize: 20 }} />
                    </IconButton>
                  </Stack>
                ))}
              </Stack>
            )}
          </Box>
        )}

        {tabValue === 1 && (
          <Stack alignItems="center" justifyContent="center" sx={{ height: "70%", textAlign: "center" }}>
            <Typography sx={{ fontSize: 44, mb: 1 }}>🏢</Typography>
            <Typography variant="subtitle1" fontWeight="700">No properties bookmarked</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, px: 4 }}>
              Properties require token booking amounts. You can add them from the buy sections.
            </Typography>
          </Stack>
        )}

        {tabValue === 2 && (
          <Stack alignItems="center" justifyContent="center" sx={{ height: "70%", textAlign: "center" }}>
            <Typography sx={{ fontSize: 44, mb: 1 }}>🔑</Typography>
            <Typography variant="subtitle1" fontWeight="700">No rental forms selected</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, px: 4 }}>
              Add properties listed for rent to initiate direct agreements.
            </Typography>
          </Stack>
        )}
      </Box>

      {/* Footer Summary & Checkout */}
      {tabValue === 0 && servicesInCart.length > 0 && (
        <Box sx={{ p: 3, borderTop: 1, borderColor: "divider", bgcolor: "white" }}>
          <Stack direction="row" justifyContent="space-between" sx={{ mb: 2.5 }}>
            <Typography variant="body1" fontWeight="600" color="text.secondary">Subtotal</Typography>
            <Typography variant="h6" fontWeight="900" color="text.primary">₹{subtotal}</Typography>
          </Stack>
          
          <Button
            variant="contained"
            fullWidth
            onClick={() => {
              setCartOpen(false);
              router.push("/checkout/services");
            }}
            sx={{
              py: 1.5,
              borderRadius: 4,
              bgcolor: "black",
              fontWeight: 700,
              textTransform: "none",
              boxShadow: "none",
              "&:hover": { bgcolor: "grey.900", boxShadow: "none" },
            }}
          >
            Proceed to Checkout
          </Button>
        </Box>
      )}
    </Drawer>
  );
}
