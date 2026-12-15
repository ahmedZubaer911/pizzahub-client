"use client";

import { useEffect, useState } from "react";
import {
  ClipboardList,
  RefreshCw,
  MapPin,
  Clock,
  CheckCircle,
  Package,
  Truck,
  LoaderCircle,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "out_for_delivery"
  | "delivered"
  | "rejected"
  | "cancelled";

interface OrderItem {
  menuItemId: string;
  itemName: string;
  price: number;
  quantity: number;
  subtotal: number;
}

interface Order {
  _id: string;
  customerId: string;
  items: OrderItem[];
  totalAmount: number;
  deliveryDate: string;
  deliveryAddress: string;
  message?: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

const statusStyles: Record<OrderStatus, string> = {
  pending:
    "bg-yellow-100 text-yellow-800 dark:bg-yellow-950/40 dark:text-yellow-300",
  confirmed: "bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-300",
  preparing:
    "bg-orange-100 text-orange-800 dark:bg-orange-950/40 dark:text-orange-300",
  out_for_delivery:
    "bg-purple-100 text-purple-800 dark:bg-purple-950/40 dark:text-purple-300",
  delivered:
    "bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-300",
  rejected: "bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-300",
  cancelled: "bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-300",
};

const nextStatus: Partial<Record<OrderStatus, OrderStatus>> = {
  pending: "confirmed",
  confirmed: "preparing",
  preparing: "out_for_delivery",
  out_for_delivery: "delivered",
};

const statusLabels: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Accepted",
  preparing: "Preparing",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

export default function VendorOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  const fetchOrders = async (showToast = false) => {
    try {
      if (showToast) {
        setRefreshing(true);
      }

      setError("");

      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error("Authentication failed. Please sign in again.");
      }

      const response = await fetch(`${API_URL}/api/orders/vendor-orders`, {
        headers: {
          Authorization: `Bearer ${data.token}`,
        },
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to fetch orders.");
      }

      setOrders(result.data || []);

      if (showToast) {
        toast.success("Orders refreshed successfully!");
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Something went wrong.";

      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      if (showToast) {
        setRefreshing(false);
      }
    }
  };

  useEffect(() => {
    const loadOrders = async () => {
      await fetchOrders();
      setLoading(false);
    };

    void loadOrders();
  }, []);

  const handleStatusUpdate = async (order: Order, status: OrderStatus) => {
    if (updatingId) return;

    if (
      status === "rejected" &&
      !window.confirm("Are you sure you want to reject this order?")
    ) {
      return;
    }

    try {
      setUpdatingId(order._id);
      setError("");

      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error("Authentication failed. Please sign in again.");
      }

      const response = await fetch(
        `${API_URL}/api/orders/vendor-orders/${order._id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${data.token}`,
          },
          body: JSON.stringify({ status }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update order.");
      }

      setOrders((currentOrders) =>
        currentOrders.map((item) =>
          item._id === order._id ? result.data : item,
        ),
      );

      const successMessages: Partial<Record<OrderStatus, string>> = {
        confirmed: "Order accepted successfully!",
        preparing: "Order marked as preparing!",
        out_for_delivery: "Order marked as out for delivery!",
        delivered: "Order marked as delivered!",
        rejected: "Order rejected successfully.",
      };

      toast.success(
        successMessages[status] || "Order status updated successfully!",
      );
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to update order.";

      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredOrders =
    filter === "all"
      ? orders
      : orders.filter((order) => order.status === filter);

  const formatDate = (date: string) =>
    new Date(date).toLocaleString("en-BD", {
      dateStyle: "medium",
      timeStyle: "short",
    });

  const formatDeliveryDate = (date: string) => {
    if (!date) return "Not specified";

    const [year, month, day] = date.split("-");
    return `${day}/${month}/${year}`;
  };

  const activeOrders = orders.filter(
    (order) => !["delivered", "rejected", "cancelled"].includes(order.status),
  ).length;

  return (
    <main className="min-h-screen bg-[#fffaf3] px-4 py-10 dark:bg-[#211b18] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-[#c92f24] dark:text-[#ffad65]">
              Vendor Dashboard
            </p>
            <h1 className="mt-2 text-3xl font-extrabold text-[#29231f] dark:text-[#fffaf3]">
              Customer Orders
            </h1>
            <p className="mt-2 text-sm text-[#786f67] dark:text-[#c7b8a9]">
              View incoming orders and manage their progress.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void fetchOrders(true)}
            disabled={loading || refreshing || updatingId !== null}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#eee2d5] bg-white px-4 py-3 text-sm font-semibold text-[#29231f] transition hover:border-[#c92f24] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#51443a] dark:bg-[#302721] dark:text-[#fffaf3]"
          >
            <RefreshCw size={17} className={refreshing ? "animate-spin" : ""} />
            {refreshing ? "Refreshing..." : "Refresh Orders"}
          </button>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#eee2d5] bg-white p-5 dark:border-[#51443a] dark:bg-[#302721]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#786f67] dark:text-[#c7b8a9]">
                  Total Orders
                </p>
                <p className="mt-2 text-3xl font-extrabold text-[#29231f] dark:text-[#fffaf3]">
                  {loading ? "—" : orders.length}
                </p>
              </div>
              <ClipboardList
                className="text-[#c92f24] dark:text-[#ffad65]"
                size={28}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#eee2d5] bg-white p-5 dark:border-[#51443a] dark:bg-[#302721]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#786f67] dark:text-[#c7b8a9]">
                  Active Orders
                </p>
                <p className="mt-2 text-3xl font-extrabold text-[#29231f] dark:text-[#fffaf3]">
                  {loading ? "—" : activeOrders}
                </p>
              </div>
              <Package
                className="text-[#c92f24] dark:text-[#ffad65]"
                size={28}
              />
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
            {error}
          </div>
        )}

        <div className="mb-6 flex flex-wrap gap-2">
          {[
            "all",
            "pending",
            "confirmed",
            "preparing",
            "out_for_delivery",
            "delivered",
            "rejected",
            "cancelled",
          ].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={`rounded-full px-4 py-2 text-xs font-semibold capitalize transition ${
                filter === status
                  ? "bg-[#c92f24] text-white"
                  : "border border-[#eee2d5] bg-white text-[#786f67] hover:border-[#c92f24] dark:border-[#51443a] dark:bg-[#302721] dark:text-[#c7b8a9]"
              }`}
            >
              {status === "all"
                ? "All Orders"
                : statusLabels[status as OrderStatus]}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <LoaderCircle className="animate-spin text-[#c92f24]" size={32} />
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="rounded-2xl border border-[#eee2d5] bg-white px-5 py-16 text-center dark:border-[#51443a] dark:bg-[#302721]">
            <ClipboardList className="mx-auto mb-4 text-[#94877c]" size={42} />
            <h2 className="text-lg font-bold text-[#29231f] dark:text-[#fffaf3]">
              No orders found
            </h2>
            <p className="mt-2 text-sm text-[#786f67] dark:text-[#c7b8a9]">
              {filter === "all"
                ? "You haven't received any orders yet."
                : `There are no ${statusLabels[filter as OrderStatus]} orders.`}
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {filteredOrders.map((order) => (
              <article
                key={order._id}
                className="rounded-2xl border border-[#eee2d5] bg-white p-5 shadow-sm dark:border-[#51443a] dark:bg-[#302721] sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#eee2d5] pb-4 dark:border-[#51443a]">
                  <div>
                    <p className="text-xs text-[#94877c] dark:text-[#b6a596]">
                      Order ID
                    </p>
                    <p className="mt-1 break-all font-semibold text-[#29231f] dark:text-[#fffaf3]">
                      #{order._id}
                    </p>
                    <p className="mt-2 flex items-center gap-2 text-xs text-[#786f67] dark:text-[#c7b8a9]">
                      <Clock size={14} />
                      {formatDate(order.createdAt)}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      statusStyles[order.status]
                    }`}
                  >
                    {statusLabels[order.status]}
                  </span>
                </div>

                <div className="grid gap-6 py-5 md:grid-cols-2">
                  <div>
                    <h3 className="mb-3 font-bold text-[#29231f] dark:text-[#fffaf3]">
                      Ordered Items
                    </h3>

                    <div className="space-y-3">
                      {order.items.map((item) => (
                        <div
                          key={item.menuItemId}
                          className="flex justify-between gap-3 text-sm"
                        >
                          <div>
                            <p className="font-medium text-[#29231f] dark:text-[#fffaf3]">
                              {item.itemName}
                            </p>
                            <p className="mt-1 text-xs text-[#786f67] dark:text-[#c7b8a9]">
                              ৳{item.price} × {item.quantity}
                            </p>
                          </div>
                          <p className="font-semibold text-[#29231f] dark:text-[#fffaf3]">
                            ৳{item.subtotal}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 flex justify-between border-t border-[#eee2d5] pt-3 dark:border-[#51443a]">
                      <span className="font-bold text-[#29231f] dark:text-[#fffaf3]">
                        Total
                      </span>
                      <span className="font-extrabold text-[#c92f24] dark:text-[#ffad65]">
                        ৳{order.totalAmount}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-3 font-bold text-[#29231f] dark:text-[#fffaf3]">
                      Delivery Information
                    </h3>

                    <div className="flex gap-3 rounded-xl bg-[#fffaf3] p-4 dark:bg-[#211b18]">
                      <MapPin
                        className="mt-0.5 shrink-0 text-[#c92f24] dark:text-[#ffad65]"
                        size={19}
                      />
                      <div>
                        <p className="text-xs font-semibold text-[#786f67] dark:text-[#c7b8a9]">
                          Delivery Address
                        </p>
                        <p className="mt-1 text-sm text-[#29231f] dark:text-[#fffaf3]">
                          {order.deliveryAddress}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 rounded-xl bg-[#fffaf3] p-4 dark:bg-[#211b18]">
                      <p className="text-xs font-semibold text-[#786f67] dark:text-[#c7b8a9]">
                        Delivery Date
                      </p>
                      <p className="mt-1 text-sm font-medium text-[#29231f] dark:text-[#fffaf3]">
                        {formatDeliveryDate(order.deliveryDate)}
                      </p>
                    </div>

                    <div className="mt-3 rounded-xl bg-[#fffaf3] p-4 dark:bg-[#211b18]">
                      <p className="text-xs font-semibold text-[#786f67] dark:text-[#c7b8a9]">
                        Special Instructions
                      </p>
                      <p className="mt-1 whitespace-pre-wrap text-sm text-[#29231f] dark:text-[#fffaf3]">
                        {order.message?.trim() || "No special instructions."}
                      </p>
                    </div>

                    <p className="mt-4 text-xs text-[#94877c] dark:text-[#b6a596]">
                      Customer ID: {order.customerId}
                    </p>
                  </div>
                </div>

                {order.status === "pending" ? (
                  <div className="flex flex-wrap justify-end gap-3 border-t border-[#eee2d5] pt-4 dark:border-[#51443a]">
                    <button
                      type="button"
                      onClick={() => void handleStatusUpdate(order, "rejected")}
                      disabled={updatingId !== null}
                      className="rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-60 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-950/30"
                    >
                      Reject Order
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        void handleStatusUpdate(order, "confirmed")
                      }
                      disabled={updatingId !== null}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#c92f24] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#a9231b] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {updatingId === order._id ? (
                        <LoaderCircle className="animate-spin" size={17} />
                      ) : (
                        <CheckCircle size={17} />
                      )}
                      {updatingId === order._id
                        ? "Updating..."
                        : "Accept Order"}
                    </button>
                  </div>
                ) : nextStatus[order.status] ? (
                  <div className="flex justify-end border-t border-[#eee2d5] pt-4 dark:border-[#51443a]">
                    <button
                      type="button"
                      onClick={() =>
                        void handleStatusUpdate(
                          order,
                          nextStatus[order.status]!,
                        )
                      }
                      disabled={updatingId !== null}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#c92f24] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#a9231b] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {updatingId === order._id ? (
                        <LoaderCircle className="animate-spin" size={17} />
                      ) : order.status === "out_for_delivery" ? (
                        <CheckCircle size={17} />
                      ) : (
                        <Truck size={17} />
                      )}
                      {updatingId === order._id
                        ? "Updating..."
                        : `Mark as ${statusLabels[nextStatus[order.status]!]}`}
                    </button>
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
