"use client";

import React from "react";
import { Drawer, IconButton, Button } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/Delete";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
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
            maxWidth: "420px",
            backgroundColor: "#ffffff",
            display: "flex",
            flexDirection: "column",
            borderTopLeftRadius: { xs: 0, sm: 24 },
            borderBottomLeftRadius: { xs: 0, sm: 24 },
            boxShadow: "-10px 0 35px -5px rgba(15, 23, 42, 0.14)",
          },
        }
      }}
    >
      {/* Header */}
      <div className="px-6 py-5 flex justify-between items-center bg-white border-b border-slate-200/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0028b8] flex items-center justify-center shrink-0">
            <ShoppingBagOutlinedIcon sx={{ fontSize: 20 }} />
          </div>
          <div>
            <h3 className="font-extrabold text-lg tracking-tight leading-none text-slate-900">
              My Cart
            </h3>
            <span className="text-xs text-slate-500 mt-1 block font-medium">
              {servicesInCart.length === 0
                ? "Manage your bookings"
                : `${servicesInCart.length} ${servicesInCart.length === 1 ? "service" : "services"} selected`}
            </span>
          </div>
        </div>
        <IconButton
          onClick={() => setCartOpen(false)}
          sx={{
            color: "#475569",
            bgcolor: "#f8fafc",
            "&:hover": { bgcolor: "#eff6ff", color: "#0028b8" }
          }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </div>

      {/* Cart Content Panel */}
      <div className="flex-1 overflow-y-auto p-5 sm:p-6 flex flex-col bg-[#f8fafc]">
        {servicesInCart.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center">
            <div className="w-full bg-white rounded-2xl border border-slate-200/80 p-8 shadow-xs flex flex-col items-center justify-center text-center">
              <div className="w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center mb-4">
                <RemoveShoppingCartOutlinedIcon className="w-6 h-6 text-[#0028b8]" />
              </div>
              <h4 className="font-extrabold text-base text-slate-900 tracking-tight">
                Your cart is empty
              </h4>
              <p className="text-slate-500 text-xs mt-1.5 mb-6 px-2 leading-relaxed">
                Browse our range of home care services to add packages.
              </p>
              <button
                onClick={() => {
                  setCartOpen(false);
                  router.push("/services");
                }}
                className="w-full py-3 bg-[#0028b8] hover:bg-[#001f8f] text-white text-xs font-bold rounded-xl transition shadow-xs cursor-pointer"
              >
                Explore Services →
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3.5">
            {servicesInCart.map((item) => (
              <div
                key={item.serviceId}
                className="p-4 border border-slate-200/80 rounded-2xl bg-white shadow-xs hover:border-blue-200 hover:shadow-md transition-all duration-200 flex items-center gap-3.5"
              >
                {item.image && (
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-16 rounded-xl object-cover border border-slate-100 shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-sm text-slate-900 leading-snug line-clamp-2">
                    {item.name}
                  </h4>
                  <p className="font-extrabold text-sm text-[#0028b8] mt-1">
                    ₹{item.price}
                  </p>
                </div>

                {/* Delete item */}
                <IconButton
                  onClick={() => removeFromCart(item.serviceId)}
                  size="small"
                  sx={{
                    alignSelf: "center",
                    color: "#dc2626",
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
        <div className="p-5 sm:p-6 border-t border-slate-200/80 bg-white">
          {/* Bill Details Container */}
          <div className="p-4 rounded-xl bg-[#f8fafc] border border-slate-200/80 mb-4 flex justify-between items-center">
            <span className="text-sm font-semibold text-slate-600">Subtotal</span>
            <span className="text-lg font-extrabold text-slate-900">₹{subtotal}</span>
          </div>

          <Button
            variant="contained"
            fullWidth
            onClick={() => {
              setCartOpen(false);
              router.push("/checkout/services");
            }}
            sx={{
              py: 1.6,
              borderRadius: "12px",
              bgcolor: "#0028b8",
              fontWeight: 700,
              textTransform: "none",
              boxShadow: "none",
              fontSize: "0.95rem",
              "&:hover": { bgcolor: "#001f8f", boxShadow: "none" },
            }}
          >
            Proceed to Checkout →
          </Button>

          <p className="text-[10px] text-center text-slate-400 font-bold tracking-wide mt-3 uppercase flex items-center justify-center gap-1">
            🔒 Secure checkout powered by Razorpay
          </p>
        </div>
      )}
    </Drawer>
  );
}
