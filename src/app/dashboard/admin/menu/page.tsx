"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Check, X, LoaderCircle, ClipboardCheck } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

interface MenuItem {
  _id: string;
  itemName: string;
  description: string;
  price: number;
  category: string;
  images?: string[];
  vendorId: string;
  createdAt?: string;
}

export default function AdminMenuPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchItems = useCallback(async () => {
    try {
      const { data, error } = await authClient.token();

      if (error || !data?.token) {
        throw new Error("Please log in again.");
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/admin/pending-menu`,
        {
          headers: {
            Authorization: `Bearer ${data.token}`,
          },
          cache: "no-store",
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Could not load menu items.");
      }

      setItems(result.data || []);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      await fetchItems();
    };

    if (!cancelled) load();

    return () => {
      cancelled = true;
    };
  }, [fetchItems]);

  const updateStatus = async (
    itemId: string,
    status: "approved" | "rejected",
  ) => {
    if (updatingId) return;

    if (
      status === "rejected" &&
      !window.confirm("Are you sure you want to reject this menu item?")
    ) {
      return;
    }

    try {
      setUpdatingId(itemId);

      const { data, error } = await authClient.token();

      if (error || !data?.token) {
        throw new Error("Please log in again.");
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/admin/menu/${itemId}/status`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${data.token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Could not update menu item.");
      }

      setItems((previous) => previous.filter((item) => item._id !== itemId));

      toast.success(
        status === "approved"
          ? "Menu item approved successfully!"
          : "Menu item rejected successfully!",
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <LoaderCircle className="h-8 w-8 animate-spin text-[#e65b35]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fffaf3] p-4 dark:bg-[#211b18] sm:p-6">
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <ClipboardCheck className="h-8 w-8 text-[#e65b35]" />
          <h1 className="text-3xl font-bold text-[#38251c] dark:text-white">
            Menu Approvals
          </h1>
        </div>

        <p className="mt-2 text-[#786f67] dark:text-[#c7b8a9]">
          Review and approve menu items submitted by vendors.
        </p>

        <p className="mt-4 text-sm font-semibold text-[#e65b35]">
          {items.length} pending submission(s)
        </p>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-[#ead9c8] bg-white p-12 text-center dark:border-[#49372c] dark:bg-[#30251f]">
          <ClipboardCheck className="mx-auto h-12 w-12 text-[#e65b35]" />
          <h2 className="mt-4 text-xl font-semibold text-[#38251c] dark:text-white">
            No pending submissions
          </h2>
          <p className="mt-2 text-sm text-[#786f67] dark:text-[#c7b8a9]">
            New vendor submissions will appear here.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <div
              key={item._id}
              className="overflow-hidden rounded-2xl border border-[#ead9c8] bg-white dark:border-[#49372c] dark:bg-[#30251f]"
            >
              <div className="relative h-52 bg-[#fff1df] dark:bg-[#49372c]">
                {item.images?.[0] ? (
                  <Image
                    src={item.images[0]}
                    alt={item.itemName}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-[#a18b78]">
                    No image available
                  </div>
                )}
              </div>

              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-xl font-bold text-[#38251c] dark:text-white">
                    {item.itemName}
                  </h2>

                  <span className="shrink-0 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                    Pending
                  </span>
                </div>

                <p className="mt-2 line-clamp-3 text-sm text-[#786f67] dark:text-[#c7b8a9]">
                  {item.description}
                </p>

                <div className="mt-4 space-y-2 text-sm text-[#786f67] dark:text-[#c7b8a9]">
                  <p>
                    Category: <strong>{item.category}</strong>
                  </p>
                  <p>
                    Price:{" "}
                    <strong className="text-[#e65b35]">${item.price}</strong>
                  </p>
                  <p className="break-all">Vendor ID: {item.vendorId}</p>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3">
                  <button
                    onClick={() => updateStatus(item._id, "approved")}
                    disabled={updatingId === item._id}
                    className="flex items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:opacity-50"
                  >
                    {updatingId === item._id ? (
                      <LoaderCircle className="h-4 w-4 animate-spin" />
                    ) : (
                      <Check className="h-4 w-4" />
                    )}
                    Approve
                  </button>

                  <button
                    onClick={() => updateStatus(item._id, "rejected")}
                    disabled={updatingId === item._id}
                    className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
                  >
                    <X className="h-4 w-4" />
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
