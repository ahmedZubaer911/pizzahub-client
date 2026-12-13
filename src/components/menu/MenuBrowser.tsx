"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, SlidersHorizontal, Pizza, ShoppingCart } from "lucide-react";
import MenuCard, { MenuItem } from "./MenuCard";
import { useCart } from "@/context/CartContext";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function MenuBrowser() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [sort, setSort] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cartMessage, setCartMessage] = useState("");
  const { addToCart, cartCount } = useCart();

  // Fetch approved menu items
  useEffect(() => {
    const fetchMenuItems = async () => {
      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams();

        if (search.trim()) params.set("search", search.trim());
        if (category) params.set("category", category);
        if (location) params.set("location", location);
        if (sort) params.set("sort", sort);

        const response = await fetch(
          `${API_URL}/api/menu?${params.toString()}`,
        );

        if (!response.ok) {
          throw new Error("Failed to load menu items.");
        }

        const result = await response.json();
        setMenuItems(result.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchMenuItems();
  }, [search, category, location, sort]);

  // Add an item to the cart
  const handleAddToCart = (item: MenuItem) => {
    setCartMessage("");
    addToCart(item);
    setCartMessage(`${item.itemName} added to cart.`);
  };

  return (
    <section className="min-h-screen bg-[#fffaf3] px-4 py-12 transition-colors dark:bg-[#211b18] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Heading */}
        <div className="mb-10 text-center">
          <span className="text-sm font-bold uppercase tracking-[0.2em] text-[#c92f24] dark:text-[#ffad65]">
            Explore Our Menu
          </span>

          <h1 className="mt-3 text-3xl font-extrabold text-[#29231f] dark:text-[#fffaf3] sm:text-4xl">
            Find Your Perfect Pizza
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[#786f67] dark:text-[#c7b8a9] sm:text-base">
            Discover delicious pizzas from trusted vendors around you.
          </p>
        </div>

        {/* Cart Link */}
        <div className="mb-6 flex justify-end">
          <Link
            href="/cart"
            className="inline-flex items-center gap-2 rounded-full bg-[#c92f24] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#a9231b]"
          >
            <ShoppingCart size={18} />
            View Cart ({cartCount})
          </Link>
        </div>

        {/* Cart Message */}
        {cartMessage && (
          <p className="mb-5 text-right text-sm font-semibold text-green-600 dark:text-green-400">
            {cartMessage}
          </p>
        )}

        {/* Filters */}
        <div className="mb-10 grid gap-4 rounded-2xl border border-[#eee2d5] bg-white p-4 dark:border-[#51443a] dark:bg-[#382820] md:grid-cols-2 lg:grid-cols-4">
          {/* Search */}
          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#786f67] dark:text-[#c7b8a9]"
            />

            <input
              type="text"
              placeholder="Search pizzas..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-[#eee2d5] bg-[#fffaf3] py-3 pl-11 pr-4 text-sm text-[#29231f] outline-none transition focus:border-[#c92f24] dark:border-[#51443a] dark:bg-[#211b18] dark:text-[#fffaf3]"
            />
          </div>

          {/* Category */}
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-[#eee2d5] bg-[#fffaf3] px-4 py-3 text-sm text-[#29231f] outline-none focus:border-[#c92f24] dark:border-[#51443a] dark:bg-[#211b18] dark:text-[#fffaf3]"
          >
            <option value="">All Categories</option>
            <option value="Classic">Classic</option>
            <option value="Vegetarian">Vegetarian</option>
            <option value="Meat Lovers">Meat Lovers</option>
            <option value="Specialty">Specialty / Gourmet</option>
            <option value="Sides">Sides / Appetizers</option>
            <option value="Beverages">Beverages / Desserts</option>
          </select>

          {/* Location */}
          <input
            type="text"
            placeholder="Filter by location..."
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="rounded-xl border border-[#eee2d5] bg-[#fffaf3] px-4 py-3 text-sm text-[#29231f] outline-none transition focus:border-[#c92f24] dark:border-[#51443a] dark:bg-[#211b18] dark:text-[#fffaf3]"
          />

          {/* Sorting */}
          <div className="relative">
            <SlidersHorizontal
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#786f67] dark:text-[#c7b8a9]"
            />

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full appearance-none rounded-xl border border-[#eee2d5] bg-[#fffaf3] py-3 pl-11 pr-4 text-sm text-[#29231f] outline-none focus:border-[#c92f24] dark:border-[#51443a] dark:bg-[#211b18] dark:text-[#fffaf3]"
            >
              <option value="">Newest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Results Heading */}
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#29231f] dark:text-[#fffaf3]">
            Available Pizzas
          </h2>

          {!loading && (
            <span className="text-sm text-[#786f67] dark:text-[#c7b8a9]">
              {menuItems.length} items found
            </span>
          )}
        </div>

        {/* Loading */}
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-96 animate-pulse rounded-2xl bg-[#f2e6d9] dark:bg-[#382820]"
              />
            ))}
          </div>
        ) : error ? (
          /* Error */
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center dark:border-red-900 dark:bg-red-950/30">
            <p className="font-semibold text-red-600 dark:text-red-400">
              {error}
            </p>

            <button
              onClick={() => window.location.reload()}
              className="mt-4 rounded-lg bg-[#c92f24] px-5 py-2 text-sm font-semibold text-white"
            >
              Try Again
            </button>
          </div>
        ) : menuItems.length === 0 ? (
          /* Empty State */
          <div className="rounded-2xl border border-dashed border-[#e5d4c3] py-20 text-center dark:border-[#51443a]">
            <Pizza
              size={42}
              className="mx-auto text-[#c92f24] dark:text-[#ffad65]"
            />

            <h3 className="mt-4 text-xl font-bold text-[#29231f] dark:text-[#fffaf3]">
              No Pizzas Found
            </h3>

            <p className="mt-2 text-sm text-[#786f67] dark:text-[#c7b8a9]">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          /* Menu Items */
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {menuItems.map((item) => (
              <MenuCard
                key={item._id}
                item={item}
                onAddToCart={handleAddToCart}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
