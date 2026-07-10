"use client";

import React from "react";
import { Drawer, Box, Typography, IconButton, Stack, Button } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/Delete";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import RemoveShoppingCartOutlinedIcon from "@mui/icons-material/RemoveShoppingCartOutlined";
import { useRouter } from "next/navigation";
import { useCart } from "./CartContext";

export default function CartDrawer() {
  const router = useRouter();
  const { cartItems, cartOpen, setCartOpen, removeFromCart } = useCart();

  const servicesInCart = cartItems.filter((item) => item.type === "service");
  const subtotal = servicesInCart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  return (
    <Drawer
      anchor="right"
      open={cartOpen}
      onClose={() => setCartOpen(false)}
      PaperProps={{
        sx: {
          width: { xs: "100%", sm: 360 }, // Sleek narrower width
          display: "flex",
          flexDirection: "column",
          borderTopLeftRadius: { xs: 0, sm: 24 },
          borderBottomLeftRadius: { xs: 0, sm: 24 },
          boxShadow: -10,
        },
      }}
    >
      {/* Header */}
      <Box sx={{ p: 3, display: "flex", justifyContent: "space-between", alignItems: "center", bgcolor: "#030712", color: "white" }}>
        <div className="flex items-start gap-3">
          <ShoppingBagIcon className="text-zinc-400 mt-[2px]" />
          <div>
            <h3 className="font-extrabold text-lg tracking-tight leading-none text-white">My Cart</h3>
            <span className="text-xs text-zinc-400 mt-1 block">Manage your bookings</span>
          </div>
        </div>
        <IconButton onClick={() => setCartOpen(false)} sx={{ color: "white" }}>
          <CloseIcon />
        </IconButton>
      </Box>

      {/* Cart Content Panel */}
      <Box sx={{ flex: 1, overflowY: "auto", p: 3, display: "flex", flexDirection: "column", bgcolor: "#f8fafc" }}>
        {servicesInCart.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center">
            {/* White Rounded Rectangle Container */}
            <div className="w-full bg-white rounded-2xl border border-zinc-200 p-8 shadow-sm flex flex-col items-center justify-center text-center">
              <div className="w-14 h-14 rounded-full bg-zinc-50 flex items-center justify-center mb-4 border border-zinc-150">
                <RemoveShoppingCartOutlinedIcon className="w-6 h-6 text-zinc-400" />
              </div>
              <Typography variant="subtitle1" fontWeight="800" color="text.primary" sx={{ letterSpacing: "-0.015em" }}>
                Your cart is empty
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 3, px: 1, lineHeight: 1.5, fontSize: "0.825rem" }}>
                Browse our range of home care services to add packages.
              </Typography>
              <button
                onClick={() => {
                  setCartOpen(false);
                  router.push("/services");
                }}
                className="w-full py-2.5 bg-black hover:bg-zinc-800 text-white text-xs font-bold rounded-xl transition shadow-sm"
              >
                Explore Services
              </button>
            </div>
          </div>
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

      {/* Footer Summary & Checkout */}
      {servicesInCart.length > 0 && (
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
