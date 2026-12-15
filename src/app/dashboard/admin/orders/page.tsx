"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Search,
  RefreshCw,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  LoaderCircle,
  MapPin,
  Clock,
  ShoppingBag,
  Store,
  User,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

interface OrderItem {
  menuItemId: string;
  itemName: string;
  price: number;
  quantity: number;
  subtotal: number;
}

interface OrderUser {
  name?: string;
  email?: string;
  businessName?: string;
}

interface Order {
  _id: string;
  customerId: string;
  vendorId: string;
  customer?: OrderUser | null;
  vendor?: OrderUser | null;
  items: OrderItem[];
  totalAmount: number;
  deliveryAddress: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

interface Pagination {
  currentPage: number;
  totalPages: number;
  totalOrders: number;
  limit: number;
}

const statuses: OrderStatus[] = [
  "pending",
  "confirmed",
  "preparing",
  "out_for_delivery",
  "delivered",
  "cancelled",
];

const statusLabels: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  preparing: "Preparing",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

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
  cancelled: "bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-300",
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    currentPage: 1,
    totalPages: 1,
    totalOrders: 0,
    limit: 10,
  });

  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const getToken = async () => {
    const { data, error: tokenError } = await authClient.token();

    if (tokenError || !data?.token) {
      throw new Error("Authentication failed. Please sign in again.");
    }

    return data.token;
  };

  const fetchOrders = useCallback(
    async (showToast = false) => {
      try {
        setLoading(true);
        setError("");

        if (!API_URL) {
          throw new Error("API URL is not configured.");
        }

        const token = await getToken();
        const params = new URLSearchParams({
          page: String(page),
          limit: "10",
        });

        if (status !== "all") {
          params.set("status", status);
        }

        if (appliedSearch.trim()) {
          params.set("search", appliedSearch.trim());
        }

        const response = await fetch(
          `${API_URL}/api/admin/orders?${params.toString()}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
          },
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to fetch orders.");
        }

        setOrders(result.data || []);
        setPagination(
          result.pagination || {
            currentPage: 1,
            totalPages: 1,
            totalOrders: 0,
            limit: 10,
          },
        );

        if (showToast) {
          toast.success("Orders refreshed successfully!");
        }
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Something went wrong.";

        setError(errorMessage);

        if (showToast) {
          toast.error(errorMessage);
        }
      } finally {
        setLoading(false);
      }
    },
    [page, status, appliedSearch],
  );

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      void fetchOrders();
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [fetchOrders]);

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedSearch = searchInput.trim();

    if (trimmedSearch === appliedSearch) {
      toast.info("These search results are already displayed.");
      return;
    }

    setPage(1);
    setAppliedSearch(trimmedSearch);
  };

  const handleStatusChange = (value: string) => {
    if (value === status) return;

    setPage(1);
    setStatus(value);

    toast.info(
      value === "all"
        ? "Showing all orders."
        : `Filtering orders by ${statusLabels[value as OrderStatus]}.`,
    );
  };

  const fetchOrderDetails = async (orderId: string) => {
    try {
      setDetailsLoading(true);
      setSelectedOrder(null);

      if (!API_URL) {
        throw new Error("API URL is not configured.");
      }

      const token = await getToken();

      const response = await fetch(`${API_URL}/api/admin/orders/${orderId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load order details.");
      }

      setSelectedOrder(result.data);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to load order details.";

      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setDetailsLoading(false);
    }
  };

  const formatDate = (date: string) =>
    new Date(date).toLocaleString("en-BD", {
      dateStyle: "medium",
      timeStyle: "short",
    });

  const getCustomerName = (order: Order) =>
    order.customer?.name || order.customer?.email || "Unknown Customer";

  const getVendorName = (order: Order) =>
    order.vendor?.businessName ||
    order.vendor?.name ||
    order.vendor?.email ||
    "Unknown Vendor";

  return (
    <main className="min-h-screen bg-[#fffaf3] px-4 py-10 dark:bg-[#211b18] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-[#c92f24] dark:text-[#ffad65]">
              Admin Dashboard
            </p>
            <h1 className="mt-2 text-3xl font-extrabold text-[#29231f] dark:text-[#fffaf3]">
              Order Management
            </h1>
            <p className="mt-2 text-sm text-[#786f67] dark:text-[#c7b8a9]">
              Monitor and review all customer orders across PizzaHub.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void fetchOrders(true)}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#eee2d5] bg-white px-4 py-3 text-sm font-semibold text-[#29231f] transition hover:border-[#c92f24] disabled:opacity-60 dark:border-[#51443a] dark:bg-[#302721] dark:text-[#fffaf3]"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
            Refresh Orders
          </button>
        </div>

        {/* Summary */}
        <div className="mb-7 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#eee2d5] bg-white p-5 dark:border-[#51443a] dark:bg-[#302721]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#786f67] dark:text-[#c7b8a9]">
                  Total Orders
                </p>
                <p className="mt-2 text-3xl font-extrabold text-[#29231f] dark:text-[#fffaf3]">
                  {loading ? "—" : pagination.totalOrders}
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
                  Showing Orders
                </p>
                <p className="mt-2 text-3xl font-extrabold text-[#29231f] dark:text-[#fffaf3]">
                  {loading ? "—" : orders.length}
                </p>
              </div>
              <ShoppingBag
                className="text-[#c92f24] dark:text-[#ffad65]"
                size={28}
              />
            </div>
          </div>
        </div>

        {/* Search and filter */}
        <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-[#eee2d5] bg-white p-4 dark:border-[#51443a] dark:bg-[#302721] sm:flex-row">
          <form onSubmit={handleSearch} className="flex flex-1 gap-2">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94877c]"
              />
              <input
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search order, customer or vendor..."
                className="w-full rounded-xl border border-[#eee2d5] bg-[#fffaf3] py-3 pl-10 pr-3 text-sm text-[#29231f] outline-none transition focus:border-[#c92f24] dark:border-[#51443a] dark:bg-[#211b18] dark:text-[#fffaf3]"
              />
            </div>

            <button
              type="submit"
              className="rounded-xl bg-[#c92f24] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#a9231b]"
            >
              Search
            </button>
          </form>

          <select
            value={status}
            onChange={(event) => handleStatusChange(event.target.value)}
            className="rounded-xl border border-[#eee2d5] bg-[#fffaf3] px-4 py-3 text-sm text-[#29231f] outline-none focus:border-[#c92f24] dark:border-[#51443a] dark:bg-[#211b18] dark:text-[#fffaf3]"
          >
            <option value="all">All Statuses</option>
            {statuses.map((item) => (
              <option key={item} value={item}>
                {statusLabels[item]}
              </option>
            ))}
          </select>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 flex flex-col justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300 sm:flex-row sm:items-center">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => void fetchOrders(true)}
              className="font-semibold underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* Orders table */}
        <div className="overflow-hidden rounded-2xl border border-[#eee2d5] bg-white dark:border-[#51443a] dark:bg-[#302721]">
          {loading ? (
            <div className="flex justify-center py-20">
              <LoaderCircle className="animate-spin text-[#c92f24]" size={32} />
            </div>
          ) : orders.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <ClipboardList
                className="mx-auto mb-4 text-[#94877c]"
                size={42}
              />
              <h2 className="text-lg font-bold text-[#29231f] dark:text-[#fffaf3]">
                No orders found
              </h2>
              <p className="mt-2 text-sm text-[#786f67] dark:text-[#c7b8a9]">
                Try changing your search or filter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-212.5 text-left text-sm">
                <thead className="bg-[#fffaf3] text-xs uppercase text-[#786f67] dark:bg-[#211b18] dark:text-[#c7b8a9]">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Order</th>
                    <th className="px-5 py-4 font-semibold">Customer</th>
                    <th className="px-5 py-4 font-semibold">Vendor</th>
                    <th className="px-5 py-4 font-semibold">Amount</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 font-semibold">Date</th>
                    <th className="px-5 py-4 text-right font-semibold">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#eee2d5] dark:divide-[#51443a]">
                  {orders.map((order) => (
                    <tr
                      key={order._id}
                      className="transition hover:bg-[#fffaf3]/70 dark:hover:bg-[#211b18]/60"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#29231f] dark:text-[#fffaf3]">
                          #{order._id.slice(-8).toUpperCase()}
                        </p>
                        <p className="mt-1 text-xs text-[#94877c]">
                          {order.items.length} item(s)
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-[#29231f] dark:text-[#fffaf3]">
                          {getCustomerName(order)}
                        </p>
                        <p className="mt-1 text-xs text-[#94877c]">
                          {order.customer?.email || "No email"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-[#29231f] dark:text-[#fffaf3]">
                          {getVendorName(order)}
                        </p>
                        <p className="mt-1 text-xs text-[#94877c]">
                          {order.vendor?.email || "No email"}
                        </p>
                      </td>

                      <td className="px-5 py-4 font-semibold text-[#29231f] dark:text-[#fffaf3]">
                        ৳{order.totalAmount}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[order.status]}`}
                        >
                          {statusLabels[order.status]}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-xs text-[#786f67] dark:text-[#c7b8a9]">
                        {formatDate(order.createdAt)}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => void fetchOrderDetails(order._id)}
                          className="inline-flex items-center gap-2 rounded-lg border border-[#eee2d5] px-3 py-2 text-xs font-semibold text-[#c92f24] transition hover:border-[#c92f24] hover:bg-[#fff5ed] dark:border-[#51443a] dark:hover:bg-[#211b18]"
                        >
                          <Eye size={15} />
                          Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination */}
        {!loading && pagination.totalOrders > 0 && (
          <div className="mt-5 flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-sm text-[#786f67] dark:text-[#c7b8a9]">
              Page {pagination.currentPage} of {pagination.totalPages} ·{" "}
              {pagination.totalOrders} total orders
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1}
                className="inline-flex items-center gap-1 rounded-lg border border-[#eee2d5] bg-white px-3 py-2 text-sm font-semibold text-[#29231f] transition hover:border-[#c92f24] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#51443a] dark:bg-[#302721] dark:text-[#fffaf3]"
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              <button
                type="button"
                onClick={() =>
                  setPage((current) =>
                    Math.min(pagination.totalPages, current + 1),
                  )
                }
                disabled={page >= pagination.totalPages}
                className="inline-flex items-center gap-1 rounded-lg border border-[#eee2d5] bg-white px-3 py-2 text-sm font-semibold text-[#29231f] transition hover:border-[#c92f24] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#51443a] dark:bg-[#302721] dark:text-[#fffaf3]"
              >
                Next
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Order details modal */}
      {(detailsLoading || selectedOrder) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => {
            if (!detailsLoading) setSelectedOrder(null);
          }}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#eee2d5] bg-white p-5 shadow-xl dark:border-[#51443a] dark:bg-[#302721] sm:p-7"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#c92f24]">
                  ORDER DETAILS
                </p>
                <h2 className="mt-1 text-xl font-bold text-[#29231f] dark:text-[#fffaf3]">
                  {selectedOrder
                    ? `Order #${selectedOrder._id.slice(-8).toUpperCase()}`
                    : "Loading order..."}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                disabled={detailsLoading}
                className="rounded-lg p-2 text-[#786f67] transition hover:bg-[#fffaf3] disabled:opacity-40 dark:hover:bg-[#211b18]"
              >
                <X size={21} />
              </button>
            </div>

            {detailsLoading ? (
              <div className="flex justify-center py-16">
                <LoaderCircle
                  className="animate-spin text-[#c92f24]"
                  size={32}
                />
              </div>
            ) : selectedOrder ? (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#fffaf3] p-4 dark:bg-[#211b18]">
                  <div>
                    <p className="text-xs text-[#94877c]">Order Status</p>
                    <span
                      className={`mt-2 inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[selectedOrder.status]}`}
                    >
                      {statusLabels[selectedOrder.status]}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-[#94877c]">Order Date</p>
                    <p className="mt-2 text-sm font-semibold text-[#29231f] dark:text-[#fffaf3]">
                      {formatDate(selectedOrder.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#eee2d5] p-4 dark:border-[#51443a]">
                    <div className="mb-3 flex items-center gap-2">
                      <User size={17} className="text-[#c92f24]" />
                      <h3 className="font-bold text-[#29231f] dark:text-[#fffaf3]">
                        Customer
                      </h3>
                    </div>
                    <p className="text-sm font-semibold text-[#29231f] dark:text-[#fffaf3]">
                      {getCustomerName(selectedOrder)}
                    </p>
                    <p className="mt-1 break-all text-xs text-[#786f67] dark:text-[#c7b8a9]">
                      {selectedOrder.customer?.email || "No email available"}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#eee2d5] p-4 dark:border-[#51443a]">
                    <div className="mb-3 flex items-center gap-2">
                      <Store size={17} className="text-[#c92f24]" />
                      <h3 className="font-bold text-[#29231f] dark:text-[#fffaf3]">
                        Vendor
                      </h3>
                    </div>
                    <p className="text-sm font-semibold text-[#29231f] dark:text-[#fffaf3]">
                      {getVendorName(selectedOrder)}
                    </p>
                    <p className="mt-1 break-all text-xs text-[#786f67] dark:text-[#c7b8a9]">
                      {selectedOrder.vendor?.email || "No email available"}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="mb-3 font-bold text-[#29231f] dark:text-[#fffaf3]">
                    Ordered Items
                  </h3>

                  <div className="space-y-3">
                    {selectedOrder.items.map((item) => (
                      <div
                        key={item.menuItemId}
                        className="flex justify-between gap-4 border-b border-[#eee2d5] pb-3 text-sm last:border-0 dark:border-[#51443a]"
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

                  <div className="mt-4 flex justify-between border-t border-[#eee2d5] pt-4 dark:border-[#51443a]">
                    <span className="font-bold text-[#29231f] dark:text-[#fffaf3]">
                      Total Amount
                    </span>
                    <span className="text-lg font-extrabold text-[#c92f24] dark:text-[#ffad65]">
                      ৳{selectedOrder.totalAmount}
                    </span>
                  </div>
                </div>

                <div className="rounded-xl bg-[#fffaf3] p-4 dark:bg-[#211b18]">
                  <div className="mb-2 flex items-center gap-2">
                    <MapPin size={17} className="text-[#c92f24]" />
                    <h3 className="font-bold text-[#29231f] dark:text-[#fffaf3]">
                      Delivery Address
                    </h3>
                  </div>
                  <p className="text-sm text-[#786f67] dark:text-[#c7b8a9]">
                    {selectedOrder.deliveryAddress}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs text-[#94877c]">
                  <Clock size={14} />
                  Last updated: {formatDate(selectedOrder.updatedAt)}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </main>
  );
}
