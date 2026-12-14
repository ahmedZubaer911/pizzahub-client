"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ClipboardList, Clock, LoaderCircle } from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface Order {
  _id: string;
  items: {
    itemName: string;
    quantity: number;
  }[];
  totalAmount: number;
  status: string;
  createdAt: string;
}

const statusStyles: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  preparing: "bg-orange-100 text-orange-800",
  out_for_delivery: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
  cancelled: "bg-red-100 text-red-800",
};

const statusLabels: Record<string, string> = {
  pending: "Pending",
  confirmed: "Accepted",
  preparing: "Preparing",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

export default function RecentOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      const fetchOrders = async () => {
        try {
          const { data, error: tokenError } = await authClient.token();

          if (tokenError || !data?.token) {
            throw new Error("Authentication failed.");
          }

          const response = await fetch(`${API_URL}/api/orders/my-orders`, {
            headers: {
              Authorization: `Bearer ${data.token}`,
            },
          });

          const result = await response.json();

          if (!response.ok) {
            throw new Error(result.message || "Failed to load orders.");
          }

          setOrders((result.data || []).slice(0, 3));
        } catch (err) {
          setError(
            err instanceof Error ? err.message : "Something went wrong.",
          );
        } finally {
          setLoading(false);
        }
      };

      void fetchOrders();
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-BD", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  return (
    <section className="rounded-2xl border border-[#eee2d5] bg-white p-6 dark:border-[#51443a] dark:bg-[#30241e]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#29231f] dark:text-[#fffaf3]">
            Recent Orders
          </h2>
          <p className="mt-1 text-sm text-[#786f67] dark:text-[#c7b8a9]">
            Keep track of your latest pizza orders.
          </p>
        </div>

        <Link
          href="/dashboard/customer/orders"
          className="flex items-center gap-2 text-sm font-semibold text-[#c92f24] transition hover:text-[#a9231b] dark:text-[#ffad65]"
        >
          View All <ArrowRight size={16} />
        </Link>
      </div>

      {loading ? (
        <div className="flex min-h-64 items-center justify-center">
          <LoaderCircle className="animate-spin text-[#c92f24]" size={30} />
        </div>
      ) : error ? (
        <p className="py-12 text-center text-sm text-red-600">{error}</p>
      ) : orders.length === 0 ? (
        <div className="flex min-h-64 flex-col items-center justify-center py-8 text-center">
          <ClipboardList size={30} className="text-[#c92f24]" />
          <h3 className="mt-5 font-bold text-[#29231f] dark:text-[#fffaf3]">
            No orders yet
          </h3>
          <p className="mt-2 text-sm text-[#786f67] dark:text-[#c7b8a9]">
            Your recent orders will appear here. Explore our menu!
          </p>
          <Link
            href="/menu"
            className="mt-5 rounded-full bg-[#c92f24] px-6 py-3 text-sm font-bold text-white hover:bg-[#a9231b]"
          >
            Explore Menu
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-[#eee2d5] p-4 dark:border-[#51443a] sm:flex-row sm:items-center"
            >
              <div>
                <p className="break-all text-sm font-semibold text-[#29231f] dark:text-[#fffaf3]">
                  Order #{order._id}
                </p>
                <p className="mt-2 flex items-center gap-2 text-xs text-[#786f67] dark:text-[#c7b8a9]">
                  <Clock size={13} />
                  {formatDate(order.createdAt)}
                </p>
                <p className="mt-2 text-sm text-[#786f67] dark:text-[#c7b8a9]">
                  {order.items.reduce((sum, item) => sum + item.quantity, 0)}{" "}
                  items · ৳{order.totalAmount}
                </p>
              </div>

              <span
                className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${
                  statusStyles[order.status] || "bg-gray-100 text-gray-700"
                }`}
              >
                {statusLabels[order.status] || order.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
