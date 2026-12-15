"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { toast } from "sonner";
import type { ReactNode } from "react";
import type { MenuItem } from "@/components/menu/MenuCard";

export interface CartItem extends MenuItem {
  quantity: number;
}

interface CartContextType {
  cart: CartItem[];
  cartCount: number;
  cartTotal: number;
  addToCart: (item: MenuItem) => void;
  updateQuantity: (id: string, quantity: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: (notify?: boolean) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_KEY = "pizzahub-cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load saved cart after the initial render
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    try {
      const savedCart = localStorage.getItem(CART_KEY);

      if (savedCart) {
        const parsedCart: unknown = JSON.parse(savedCart);

        if (Array.isArray(parsedCart)) {
          setCart(parsedCart as CartItem[]);
        }
      }
    } catch (error) {
      console.error("Failed to load cart:", error);
      setCart([]);
    } finally {
      setIsLoaded(true);
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  // Save cart whenever it changes, but only after loading
  useEffect(() => {
    if (!isLoaded) return;

    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch (error) {
      console.error("Failed to save cart:", error);
    }
  }, [cart, isLoaded]);

  // Add item to cart
  const addToCart = (item: MenuItem) => {
    if (cart.length > 0 && cart[0].vendorId !== item.vendorId) {
      const confirmed = window.confirm(
        "Your cart contains items from another vendor. Replace your current cart?",
      );

      if (!confirmed) {
        toast.info("Your cart was not changed.");
        return;
      }

      setCart([{ ...item, quantity: 1 }]);
      toast.success("Your cart has been updated with the new item!");
      return;
    }

    const existingItem = cart.find((cartItem) => cartItem._id === item._id);

    setCart((previousCart) => {
      if (existingItem) {
        return previousCart.map((cartItem) =>
          cartItem._id === item._id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem,
        );
      }

      return [...previousCart, { ...item, quantity: 1 }];
    });

    toast.success(
      existingItem
        ? `${item.itemName} quantity increased!`
        : `${item.itemName} added to cart!`,
    );
  };
  // Update item quantity
  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }

    setCart((previousCart) =>
      previousCart.map((item) =>
        item._id === id ? { ...item, quantity } : item,
      ),
    );
  };

  // Remove item from cart
  const removeFromCart = (id: string) => {
    const item = cart.find((cartItem) => cartItem._id === id);

    setCart((previousCart) =>
      previousCart.filter((cartItem) => cartItem._id !== id),
    );

    if (item) {
      toast.success(`${item.itemName} removed from cart.`);
    }
  };

  // Clear entire cart
  const clearCart = (notify = true) => {
    if (cart.length === 0) return;

    setCart([]);

    if (notify) {
      toast.success("Your cart has been cleared!");
    }
  };

  // Calculate total quantity
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  // Calculate total price
  const cartTotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        cartCount,
        cartTotal,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}
