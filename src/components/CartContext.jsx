"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem("estind-cart");
    if (savedCart) {
      try {
        setCartItems(JSON.parse(savedCart));
      } catch (err) {
        console.error("Failed to parse cart storage", err);
      }
    }
  }, []);

  // Save cart to localStorage on changes
  const saveCart = (items) => {
    setCartItems(items);
    localStorage.setItem("estind-cart", JSON.stringify(items));
  };

  const addToCart = (service, selectedCity) => {
    if (!service || !selectedCity) return;

    // Find the resolved price for the active city
    const cityPriceObj = service.cityPricing?.find(
      (cp) => (cp.city?._id || cp.city) === selectedCity._id
    );
    const resolvedPrice = cityPriceObj ? cityPriceObj.price : service.basePrice;

    const existingIndex = cartItems.findIndex((item) => item.serviceId === service._id);

    if (existingIndex > -1) {
      // If already in cart, do nothing and just show the cart
      setCartOpen(true);
      return;
    }

    // Add as new item
    const newItem = {
      serviceId: service._id,
      name: service.name,
      image: service.image,
      price: resolvedPrice,
      quantity: 1,
      type: "service",
    };
    saveCart([...cartItems, newItem]);
    setCartOpen(true); // Open the cart drawer automatically
  };

  const removeFromCart = (serviceId) => {
    const updated = cartItems.filter((item) => item.serviceId !== serviceId);
    saveCart(updated);
  };

  const updateQuantity = (serviceId, val) => {
    if (val < 1) {
      removeFromCart(serviceId);
      return;
    }
    const updated = cartItems.map((item) =>
      item.serviceId === serviceId ? { ...item, quantity: val } : item
    );
    saveCart(updated);
  };

  const clearCart = () => {
    saveCart([]);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartOpen,
        setCartOpen,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
