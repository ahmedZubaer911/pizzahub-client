"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Clock3,
  MapPin,
  PackageCheck,
  ShoppingBag,
  XCircle,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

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
  vendorId: string;
  items: OrderItem[];
  totalAmount: number;
  deliveryAddress: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  const getToken = async () => {
    const { data, error } = await authClient.token();

    if (error || !data?.token) {
      throw new Error("Please log in to view your orders.");
    }

    return data.token;
  };

  // Fetch all customer orders
  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const token = await getToken();

      const response = await fetch(`${API_URL}/api/orders/my-orders`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch your orders.");
      }

      setOrders(data.data);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const { data, error } = await authClient.token();

        if (error || !data?.token) {
          throw new Error("Please log in to view your orders.");
        }

        const response = await fetch(`${API_URL}/api/orders/my-orders`, {
          headers: {
            Authorization: `Bearer ${data.token}`,
          },
          credentials: "include",
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to fetch your orders.");
        }

        setOrders(result.data);
      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Something went wrong.",
        );
      } finally {
        setLoading(false);
      }
    };

    void loadOrders();
  }, []);

  // Fetch details of a specific order
  const handleViewDetails = async (orderId: string) => {
    if (selectedOrder?._id === orderId) {
      setSelectedOrder(null);
      return;
    }

    try {
      setActionLoading(orderId);
      setError("");

      const token = await getToken();

      const response = await fetch(`${API_URL}/api/orders/${orderId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch order details.");
      }

      setSelectedOrder(data.data);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to fetch order details.",
      );
    } finally {
      setActionLoading("");
    }
  };

  // Cancel a pending order
  const handleCancelOrder = async (orderId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this order?",
    );

    if (!confirmed) return;

    try {
      setActionLoading(orderId);
      setError("");

      const token = await getToken();

      const response = await fetch(`${API_URL}/api/orders/${orderId}/cancel`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to cancel your order.");
      }

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === orderId ? data.data : order,
        ),
      );

      if (selectedOrder?._id === orderId) {
        setSelectedOrder(data.data);
      }
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to cancel your order.",
      );
    } finally {
      setActionLoading("");
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status.toLowerCase()) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300";
      case "confirmed":
      case "accepted":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300";
      case "preparing":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300";
      case "delivered":
        return "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300";
      case "cancelled":
        return "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300";
      default:
        return "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300";
    }
  };

  return (
    <div className="min-h-screen bg-[#fffaf3] px-4 py-10 dark:bg-[#211914]">
      <div className="mx-auto max-w-5xl">
        {/* Page Header */}
        <div className="mb-8">
          <Link
            href="/menu"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-[#786f67] transition hover:text-[#c92f24] dark:text-[#c7b8a9] dark:hover:text-[#ffad65]"
          >
            <ArrowLeft size={17} />
            Back to Menu
          </Link>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-[#c92f24] dark:text-[#ffad65]">
                Your PizzaHub activity
              </p>

              <h1 className="text-3xl font-extrabold text-[#29231f] dark:text-[#fffaf3] sm:text-4xl">
                My Orders
              </h1>

              <p className="mt-2 text-sm text-[#786f67] dark:text-[#c7b8a9]">
                Keep track of your delicious orders.
              </p>
            </div>

            <button
              onClick={fetchOrders}
              disabled={loading}
              className="rounded-xl border border-[#eee2d5] bg-white px-5 py-3 text-sm font-semibold text-[#29231f] transition hover:border-[#c92f24] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#51443a] dark:bg-[#382820] dark:text-[#fffaf3]"
            >
              {loading ? "Refreshing..." : "Refresh Orders"}
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="space-y-5">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-44 animate-pulse rounded-2xl bg-[#f0e6da] dark:bg-[#382820]"
              />
            ))}
          </div>
        ) : orders.length === 0 ? (
          /* Empty State */
          <div className="rounded-2xl border border-[#eee2d5] bg-white px-6 py-16 text-center dark:border-[#51443a] dark:bg-[#382820]">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#fff1df] text-[#c92f24] dark:bg-[#49372c] dark:text-[#ffad65]">
              <ShoppingBag size={36} />
            </div>

            <h2 className="mt-6 text-2xl font-bold text-[#29231f] dark:text-[#fffaf3]">
              No Orders Yet
            </h2>

            <p className="mx-auto mt-2 max-w-sm text-sm text-[#786f67] dark:text-[#c7b8a9]">
              You haven&apos;t placed any orders yet. Explore our menu and find
              something delicious!
            </p>

            <Link
              href="/menu"
              className="mt-6 inline-flex items-center justify-center rounded-xl bg-[#c92f24] px-6 py-3 font-semibold text-white transition hover:bg-[#a9231b]"
            >
              Explore Menu
            </Link>
          </div>
        ) : (
          /* Orders List */
          <div className="space-y-5">
            <p className="text-sm font-medium text-[#786f67] dark:text-[#c7b8a9]">
              {orders.length} {orders.length === 1 ? "order" : "orders"} found
            </p>

            {orders.map((order) => {
              const isExpanded = selectedOrder?._id === order._id;
              const isBusy = actionLoading === order._id;

              return (
                <article
                  key={order._id}
                  className="overflow-hidden rounded-2xl border border-[#eee2d5] bg-white shadow-sm dark:border-[#51443a] dark:bg-[#382820]"
                >
                  {/* Order Summary */}
                  <div className="p-5 sm:p-6">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div>
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="text-lg font-bold text-[#29231f] dark:text-[#fffaf3]">
                            Order #{order._id.slice(-8).toUpperCase()}
                          </span>

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${getStatusStyle(order.status)}`}
                          >
                            {order.status}
                          </span>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#786f67] dark:text-[#c7b8a9]">
                          <span className="flex items-center gap-2">
                            <CalendarDays size={15} />
                            {new Date(order.createdAt).toLocaleDateString()}
                          </span>

                          <span className="flex items-center gap-2">
                            <Clock3 size={15} />
                            {new Date(order.createdAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                      </div>

                      <div className="sm:text-right">
                        <p className="text-xs font-medium text-[#786f67] dark:text-[#c7b8a9]">
                          Total Amount
                        </p>

                        <p className="mt-1 text-2xl font-extrabold text-[#c92f24] dark:text-[#ffad65]">
                          ৳{order.totalAmount.toLocaleString()}
                        </p>
                      </div>
                    </div>

                    <div className="my-5 border-t border-[#eee2d5] dark:border-[#51443a]" />

                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                      <div className="flex items-center gap-3 text-sm text-[#786f67] dark:text-[#c7b8a9]">
                        <PackageCheck
                          size={20}
                          className="shrink-0 text-[#c92f24] dark:text-[#ffad65]"
                        />
                        {order.items.length}{" "}
                        {order.items.length === 1 ? "item" : "items"} ordered
                      </div>

                      <div className="flex flex-wrap gap-3">
                        <button
                          onClick={() => handleViewDetails(order._id)}
                          disabled={isBusy}
                          className="flex items-center gap-2 rounded-xl border border-[#eee2d5] px-4 py-2.5 text-sm font-semibold text-[#29231f] transition hover:border-[#c92f24] hover:text-[#c92f24] disabled:opacity-50 dark:border-[#51443a] dark:text-[#fffaf3] dark:hover:border-[#ffad65] dark:hover:text-[#ffad65]"
                        >
                          {isBusy
                            ? "Please wait..."
                            : isExpanded
                              ? "Hide Details"
                              : "View Details"}

                          {isExpanded ? (
                            <ChevronUp size={16} />
                          ) : (
                            <ChevronDown size={16} />
                          )}
                        </button>

                        {order.status.toLowerCase() === "pending" && (
                          <button
                            onClick={() => handleCancelOrder(order._id)}
                            disabled={isBusy}
                            className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-950"
                          >
                            <XCircle size={16} />
                            Cancel Order
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Expanded Order Details */}
                  {isExpanded && selectedOrder && (
                    <div className="border-t border-[#eee2d5] bg-[#fffaf3] p-5 dark:border-[#51443a] dark:bg-[#2d211b] sm:p-6">
                      <h3 className="mb-4 font-bold text-[#29231f] dark:text-[#fffaf3]">
                        Order Details
                      </h3>

                      <div className="space-y-3">
                        {selectedOrder.items.map((item, index) => (
                          <div
                            key={`${item.menuItemId}-${index}`}
                            className="flex items-center justify-between gap-4 rounded-xl bg-white p-4 dark:bg-[#382820]"
                          >
                            <div>
                              <p className="font-semibold text-[#29231f] dark:text-[#fffaf3]">
                                {item.itemName}
                              </p>

                              <p className="mt-1 text-sm text-[#786f67] dark:text-[#c7b8a9]">
                                ৳{item.price.toLocaleString()} × {item.quantity}
                              </p>
                            </div>

                            <p className="font-bold text-[#c92f24] dark:text-[#ffad65]">
                              ৳{item.subtotal.toLocaleString()}
                            </p>
                          </div>
                        ))}
                      </div>

                      <div className="mt-5 flex items-start gap-3">
                        <MapPin
                          size={20}
                          className="mt-0.5 shrink-0 text-[#c92f24] dark:text-[#ffad65]"
                        />

                        <div>
                          <p className="text-sm font-semibold text-[#29231f] dark:text-[#fffaf3]">
                            Delivery Address
                          </p>

                          <p className="mt-1 text-sm text-[#786f67] dark:text-[#c7b8a9]">
                            {selectedOrder.deliveryAddress}
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 flex justify-between border-t border-[#eee2d5] pt-4 dark:border-[#51443a]">
                        <span className="font-bold text-[#29231f] dark:text-[#fffaf3]">
                          Total
                        </span>

                        <span className="text-lg font-extrabold text-[#c92f24] dark:text-[#ffad65]">
                          ৳{selectedOrder.totalAmount.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
