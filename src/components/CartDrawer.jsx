"use client";

import React from "react";
import { Drawer, IconButton, Button } from "@mui/material";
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
      slotProps={{
        paper: {
          sx: {
            width: "100vw",
            maxWidth: "100vw",
            "@media (min-width: 900px)": {
              width: "25vw",
              maxWidth: "25vw",
            },
            "@media (min-width: 1300px)": {
              width: "22vw",
              maxWidth: "22vw",
            },
            backgroundColor: "var(--background)",
            display: "flex",
            flexDirection: "column",
            borderTopLeftRadius: { xs: 0, sm: 24 },
            borderBottomLeftRadius: { xs: 0, sm: 24 },
            boxShadow: -10,
          },
        }
      }}
    >
      {/* Header */}
      <div className="p-6 flex justify-between items-center bg-[#030712] text-white">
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
      </div>

      {/* Cart Content Panel */}
      <div className="flex-1 overflow-y-auto p-6 flex flex-col bg-[#f8fafc]">
        {servicesInCart.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center">
            {/* White Rounded Rectangle Container */}
            <div className="w-full bg-white rounded-2xl border border-zinc-200 p-8 shadow-sm flex flex-col items-center justify-center text-center">
              <div className="w-14 h-14 rounded-full bg-zinc-50 flex items-center justify-center mb-4 border border-zinc-200">
                <RemoveShoppingCartOutlinedIcon className="w-6 h-6 text-zinc-400" />
              </div>
              <h4 className="font-extrabold text-base text-zinc-900 tracking-tight">
                Your cart is empty
              </h4>
              <p className="text-zinc-500 text-xs mt-1 mb-6 px-1 leading-relaxed">
                Browse our range of home care services to add packages.
              </p>
              <button
                onClick={() => {
                  setCartOpen(false);
                  router.push("/services");
                }}
                className="w-full py-2.5 bg-black hover:bg-zinc-800 text-white text-xs font-bold rounded-xl transition shadow-sm cursor-pointer"
              >
                Explore Services
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {servicesInCart.map((item) => (
              <div
                key={item.serviceId}
                className="p-4 border border-zinc-100 rounded-xl bg-white shadow-sm hover:border-zinc-300 hover:shadow-md transition-all duration-200 flex items-center gap-4"
              >
                {item.image && (
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-16 rounded-lg object-cover border border-zinc-100"
                  />
                )}
                <div className="flex-1">
                  <h4 className="font-bold text-sm text-zinc-900 leading-snug">
                    {item.name}
                  </h4>
                  <p className="font-extrabold text-sm text-zinc-900 mt-1">
                    ₹{item.price}
                  </p>
                </div>

                {/* Delete item */}
                <IconButton
                  onClick={() => removeFromCart(item.serviceId)}
                  color="error"
                  size="small"
                  sx={{
                    alignSelf: "center",
                    bgcolor: "#fef2f2",
                    "&:hover": { bgcolor: "#fee2e2" },
                  }}
                >
                  <DeleteIcon sx={{ fontSize: 18 }} />
                </IconButton>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer Summary & Checkout */}
      {servicesInCart.length > 0 && (
        <div className="p-6 border-t border-zinc-100 bg-white">
          {/* Bill Details Container */}
          <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-100 mb-6 flex justify-between items-center">
            <span className="text-sm font-semibold text-zinc-600">Subtotal</span>
            <span className="text-lg font-extrabold text-zinc-900">₹{subtotal}</span>
          </div>

          <Button
            variant="contained"
            fullWidth
            onClick={() => {
              setCartOpen(false);
              router.push("/checkout/services");
            }}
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
            Proceed to Checkout
          </Button>

          <p className="text-[10px] text-center text-zinc-400 font-bold tracking-wide mt-3 uppercase flex items-center justify-center gap-1">
            🔒 Secure checkout powered by Razorpay
          </p>
        </div>
      )}
    </Drawer>
  );
}
