"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus,
  RefreshCw,
  UtensilsCrossed,
  MapPin,
  Tag,
  Pencil,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";

interface MenuItem {
  _id: string;
  itemName: string;
  category: string;
  description: string;
  price: number;
  location: string;
  images: string[];
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const statusStyles = {
  pending:
    "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400",
  approved:
    "bg-green-100 text-green-700 dark:bg-green-950/50 dark:text-green-400",
  rejected: "bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-400",
};

export default function VendorMenuPage() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchMenuItems = async (showToast = false) => {
    try {
      setLoading(true);
      setError("");

      const tokenResponse = await fetch(`${API_URL}/api/auth/token`, {
        credentials: "include",
      });

      const tokenData = await tokenResponse.json();

      if (!tokenResponse.ok || !tokenData.token) {
        throw new Error("Authentication failed. Please sign in again.");
      }

      const response = await fetch(`${API_URL}/api/menu/my-menu`, {
        headers: {
          Authorization: `Bearer ${tokenData.token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load menu items.");
      }

      setMenuItems(result.data || []);

      if (showToast) {
        toast.success("Menu items refreshed successfully!");
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong.";

      setError(message);

      if (showToast) {
        toast.error(message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this menu item? This action cannot be undone.",
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);

      const tokenResponse = await fetch(`${API_URL}/api/auth/token`, {
        credentials: "include",
      });

      const tokenData = await tokenResponse.json();

      if (!tokenResponse.ok || !tokenData.token) {
        throw new Error("Authentication failed. Please sign in again.");
      }

      const response = await fetch(`${API_URL}/api/menu/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${tokenData.token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete menu item.");
      }

      setMenuItems((previousItems) =>
        previousItems.filter((item) => item._id !== id),
      );

      toast.success("Menu item deleted successfully!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setDeletingId(null);
    }
  };

  useEffect(() => {
    const loadMenuItems = async () => {
      try {
        const tokenResponse = await fetch(`${API_URL}/api/auth/token`, {
          credentials: "include",
        });

        const tokenData = await tokenResponse.json();

        if (!tokenResponse.ok || !tokenData.token) {
          throw new Error("Authentication failed. Please sign in again.");
        }

        const response = await fetch(`${API_URL}/api/menu/my-menu`, {
          headers: {
            Authorization: `Bearer ${tokenData.token}`,
          },
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load menu items.");
        }

        setMenuItems(result.data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    void loadMenuItems();
  }, []);

  return (
    <main className="min-h-screen bg-[#fffaf3] px-4 py-10 dark:bg-[#211b18] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-[#c92f24] dark:text-[#ffad65]">
              Vendor Dashboard
            </p>

            <h1 className="mt-2 text-3xl font-extrabold text-[#29231f] dark:text-[#fffaf3]">
              My Menu Items
            </h1>

            <p className="mt-2 text-sm text-[#786f67] dark:text-[#c7b8a9]">
              Manage your restaurant&apos;s pizza menu and approval status.
            </p>
          </div>

          <Link
            href="/dashboard/vendor/menu/add"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#c92f24] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#a9231b]"
          >
            <Plus size={18} />
            Add New Item
          </Link>
        </div>

        {/* Summary */}
        <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: "Total Items", value: menuItems.length },
            {
              label: "Pending",
              value: menuItems.filter((item) => item.status === "pending")
                .length,
            },
            {
              label: "Approved",
              value: menuItems.filter((item) => item.status === "approved")
                .length,
            },
            {
              label: "Rejected",
              value: menuItems.filter((item) => item.status === "rejected")
                .length,
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#eee2d5] bg-white p-5 dark:border-[#51443a] dark:bg-[#30241e]"
            >
              <p className="text-sm text-[#786f67] dark:text-[#c7b8a9]">
                {stat.label}
              </p>
              <h2 className="mt-2 text-3xl font-extrabold text-[#29231f] dark:text-[#fffaf3]">
                {stat.value}
              </h2>
            </div>
          ))}
        </div>

        {/* Refresh */}
        <div className="mb-5 flex justify-end">
          <button
            onClick={() => fetchMenuItems(true)}
            disabled={loading}
            className="flex items-center gap-2 rounded-full border border-[#eee2d5] bg-white px-4 py-2 text-sm font-semibold text-[#786f67] transition hover:bg-[#fff1df] disabled:opacity-50 dark:border-[#51443a] dark:bg-[#30241e] dark:text-[#c7b8a9]"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* Loading */}
        {loading && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-80 animate-pulse rounded-2xl bg-[#eee2d5] dark:bg-[#30241e]"
              />
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center dark:border-red-900 dark:bg-red-950/20">
            <p className="font-semibold text-red-600 dark:text-red-400">
              {error}
            </p>
            <button
              onClick={() => fetchMenuItems(true)}
              className="mt-4 rounded-full bg-[#c92f24] px-5 py-2 text-sm font-bold text-white"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && menuItems.length === 0 && (
          <div className="rounded-2xl border border-[#eee2d5] bg-white px-6 py-16 text-center dark:border-[#51443a] dark:bg-[#30241e]">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#fff1df] text-[#c92f24] dark:bg-[#49372c] dark:text-[#ffad65]">
              <UtensilsCrossed size={30} />
            </div>

            <h2 className="mt-5 text-xl font-bold text-[#29231f] dark:text-[#fffaf3]">
              No menu items yet
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#786f67] dark:text-[#c7b8a9]">
              You haven&apos;t added any pizzas yet. Start building your
              restaurant menu today!
            </p>

            <Link
              href="/dashboard/vendor/menu/add"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#c92f24] px-6 py-3 text-sm font-bold text-white hover:bg-[#a9231b]"
            >
              <Plus size={18} />
              Add Your First Item
            </Link>
          </div>
        )}

        {/* Menu Items */}
        {!loading && !error && menuItems.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {menuItems.map((item) => (
              <div
                key={item._id}
                className="overflow-hidden rounded-2xl border border-[#eee2d5] bg-white transition hover:-translate-y-1 hover:shadow-lg dark:border-[#51443a] dark:bg-[#30241e]"
              >
                <div className="relative h-52 bg-[#fff1df] dark:bg-[#49372c]">
                  {item.images?.[0] ? (
                    <Image
                      src={item.images[0]}
                      alt={item.itemName}
                      fill
                      priority
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[#c92f24]">
                      <UtensilsCrossed size={42} />
                    </div>
                  )}

                  <span
                    className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-bold capitalize ${statusStyles[item.status] || statusStyles.pending}`}
                  >
                    {item.status}
                  </span>
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-lg font-bold text-[#29231f] dark:text-[#fffaf3]">
                      {item.itemName}
                    </h3>

                    <span className="shrink-0 font-extrabold text-[#c92f24] dark:text-[#ffad65]">
                      ৳{item.price}
                    </span>
                  </div>

                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-[#786f67] dark:text-[#c7b8a9]">
                    {item.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-4 border-t border-[#eee2d5] pt-4 text-xs text-[#786f67] dark:border-[#51443a] dark:text-[#c7b8a9]">
                    <span className="flex items-center gap-1">
                      <Tag size={14} />
                      {item.category}
                    </span>

                    <span className="flex items-center gap-1">
                      <MapPin size={14} />
                      {item.location}
                    </span>
                  </div>
                  {/* Edit and Delete Actions */}
                  <div className="mt-5 flex gap-3">
                    <Link
                      href={`/dashboard/vendor/menu/edit/${item._id}?id=${item._id}`}
                      className="flex flex-1 items-center justify-center gap-2 rounded-full border border-[#eee2d5] px-4 py-2.5 text-sm font-bold text-[#29231f] transition hover:border-[#c92f24] hover:text-[#c92f24] dark:border-[#51443a] dark:text-[#fffaf3] dark:hover:border-[#ffad65] dark:hover:text-[#ffad65]"
                    >
                      <Pencil size={15} />
                      Edit
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleDelete(item._id)}
                      disabled={deletingId === item._id}
                      className="flex flex-1 items-center justify-center gap-2 rounded-full border border-red-200 px-4 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/30"
                    >
                      <Trash2 size={15} />
                      {deletingId === item._id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
