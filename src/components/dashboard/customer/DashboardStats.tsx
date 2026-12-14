"use client";

import { useEffect, useState } from "react";
import {
  Clock3,
  CheckCircle2,
  ShoppingBag,
  XCircle,
  LoaderCircle,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "out_for_delivery"
  | "delivered"
  | "rejected"
  | "cancelled";

interface Order {
  status: OrderStatus;
}

export default function DashboardStats() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      const fetchStats = async () => {
        try {
          const { data, error } = await authClient.token();

          if (error || !data?.token) {
            throw new Error("Authentication failed.");
          }

          const response = await fetch(`${API_URL}/api/orders/my-orders`, {
            headers: {
              Authorization: `Bearer ${data.token}`,
            },
          });

          const result = await response.json();

          if (!response.ok) {
            throw new Error(result.message || "Failed to load statistics.");
          }

          setOrders(result.data || []);
        } catch (err) {
          console.error("Dashboard statistics error:", err);
        } finally {
          setLoading(false);
        }
      };

      void fetchStats();
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  const stats = [
    {
      label: "Total Orders",
      value: orders.length,
      description: "All time orders",
      icon: ShoppingBag,
      color: "bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400",
    },
    {
      label: "Pending Orders",
      value: orders.filter((order) => order.status === "pending").length,
      description: "Waiting for confirmation",
      icon: Clock3,
      color:
        "bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400",
    },
    {
      label: "Accepted Orders",
      value: orders.filter((order) =>
        ["confirmed", "preparing", "out_for_delivery", "delivered"].includes(
          order.status,
        ),
      ).length,
      description: "Accepted and processing orders",
      icon: CheckCircle2,
      color:
        "bg-green-50 text-green-600 dark:bg-green-950/40 dark:text-green-400",
    },
    {
      label: "Rejected Orders",
      value: orders.filter((order) => order.status === "rejected").length,
      description: "Orders rejected by vendors",
      icon: XCircle,
      color: "bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.label}
            className="rounded-2xl border border-[#eee2d5] bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg dark:border-[#51443a] dark:bg-[#30241e]"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[#786f67] dark:text-[#c7b8a9]">
                  {stat.label}
                </p>
                <h3 className="mt-2 text-3xl font-extrabold text-[#29231f] dark:text-[#fffaf3]">
                  {loading ? (
                    <LoaderCircle
                      size={25}
                      className="animate-spin text-[#c92f24]"
                    />
                  ) : (
                    stat.value
                  )}
                </h3>
              </div>

              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}
              >
                <Icon size={23} />
              </div>
            </div>

            <p className="mt-4 text-xs text-[#786f67] dark:text-[#c7b8a9]">
              {stat.description}
            </p>
          </div>
        );
      })}
    </div>
  );
}
