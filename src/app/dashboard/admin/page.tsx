"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  ClipboardCheck,
  CreditCard,
  Store,
  ShoppingBag,
  DollarSign,
  CheckCircle2,
  Clock,
  ChefHat,
  Truck,
  XCircle,
  RefreshCw,
  ArrowRight,
  ClipboardList,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

interface Analytics {
  users: {
    total: number;
    vendors: number;
    customers: number;
    admins: number;
  };
  menu: {
    total: number;
    approved: number;
    pending: number;
  };
  orders: {
    total: number;
    byStatus: Record<string, number>;
  };
  revenue: {
    totalCents: number;
    currency: string;
  };
  recentTransactions: {
    _id: string;
    vendorName?: string;
    vendorEmail?: string;
    amountCents: number;
    currency: string;
    status: string;
    createdAt: string;
  }[];
}

const sections = [
  {
    title: "Manage Users",
    description: "View users and manage their roles.",
    href: "/dashboard/admin/users",
    icon: Users,
    color: "text-blue-600 bg-blue-50 dark:bg-blue-500/10",
  },
  {
    title: "Menu Approvals",
    description: "Review vendor menu submissions.",
    href: "/dashboard/admin/menu",
    icon: ClipboardCheck,
    color: "text-orange-600 bg-orange-50 dark:bg-orange-500/10",
  },
  {
    title: "Transactions",
    description: "View subscription transactions.",
    href: "/dashboard/admin/transactions",
    icon: CreditCard,
    color: "text-purple-600 bg-purple-50 dark:bg-purple-500/10",
  },
  {
    title: "Order Management",
    description: "Monitor and review all customer orders.",
    href: "/dashboard/admin/orders",
    icon: ClipboardList,
    color: "text-green-600 bg-green-50 dark:bg-green-500/10",
  },
];

const orderStatusCards = [
  { key: "pending", label: "Pending", icon: Clock, color: "text-amber-600" },
  {
    key: "confirmed",
    label: "Confirmed",
    icon: CheckCircle2,
    color: "text-blue-600",
  },
  {
    key: "preparing",
    label: "Preparing",
    icon: ChefHat,
    color: "text-orange-600",
  },
  {
    key: "out_for_delivery",
    label: "Out for delivery",
    icon: Truck,
    color: "text-indigo-600",
  },
  {
    key: "delivered",
    label: "Delivered",
    icon: CheckCircle2,
    color: "text-green-600",
  },
  {
    key: "cancelled",
    label: "Cancelled",
    icon: XCircle,
    color: "text-red-600",
  },
];

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      if (!API_URL) {
        throw new Error("API URL is not configured.");
      }

      const { data } = await authClient.token();

      if (!data?.token) {
        throw new Error("Please log in again.");
      }

      const response = await fetch(`${API_URL}/api/admin/analytics`, {
        headers: {
          Authorization: `Bearer ${data.token}`,
        },
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load analytics.");
      }

      setAnalytics(result.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [API_URL]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      void fetchAnalytics();
    }, 0);

    return () => clearTimeout(timeoutId);
  }, [fetchAnalytics]);

  const formatAmount = (amount: number, currency = "USD") =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
    }).format(amount / 100);

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  const stats = [
    {
      title: "Total Users",
      value: analytics?.users.total ?? 0,
      subtitle: `${analytics?.users.customers ?? 0} customers`,
      icon: Users,
      color: "text-blue-600 bg-blue-50 dark:bg-blue-500/10",
    },
    {
      title: "Total Vendors",
      value: analytics?.users.vendors ?? 0,
      subtitle: "Registered vendors",
      icon: Store,
      color: "text-orange-600 bg-orange-50 dark:bg-orange-500/10",
    },
    {
      title: "Total Orders",
      value: analytics?.orders.total ?? 0,
      subtitle: "All platform orders",
      icon: ShoppingBag,
      color: "text-green-600 bg-green-50 dark:bg-green-500/10",
    },
    {
      title: "Subscription Revenue",
      value: formatAmount(
        analytics?.revenue.totalCents ?? 0,
        analytics?.revenue.currency || "USD",
      ),
      subtitle: "Successful payments",
      icon: DollarSign,
      color: "text-purple-600 bg-purple-50 dark:bg-purple-500/10",
    },
  ];

  return (
    <div className="min-h-screen w-full space-y-8 bg-[#fffaf3] px-5 py-8 sm:px-8 lg:px-10 dark:bg-[#211b18]">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-[#e65b35]">ADMINISTRATION</p>
          <h1 className="mt-1 text-3xl font-bold text-[#38251c] dark:text-white">
            Admin Dashboard
          </h1>
          <p className="mt-2 text-[#786f67] dark:text-[#c7b8a9]">
            Welcome back, Admin! Here&apos;s what&apos;s happening at PizzaHub.
          </p>
        </div>

        <button
          onClick={fetchAnalytics}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-[#ead9c8] bg-white px-4 py-2.5 text-sm font-semibold text-[#38251c] transition hover:border-orange-400 dark:border-[#49372c] dark:bg-[#30251f] dark:text-white"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Loading and error */}
      {error && (
        <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/30 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          <button
            onClick={fetchAnalytics}
            className="text-sm font-semibold text-red-700 dark:text-red-300"
          >
            Try again
          </button>
        </div>
      )}

      {/* Main statistics */}
      <section>
        <h2 className="mb-4 text-lg font-bold text-[#38251c] dark:text-white">
          Platform Overview
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-2xl border border-[#ead9c8] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md dark:border-[#49372c] dark:bg-[#30251f]"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-[#786f67] dark:text-[#c7b8a9]">
                    {stat.title}
                  </p>
                  <div className={`rounded-xl p-3 ${stat.color}`}>
                    <Icon size={21} />
                  </div>
                </div>

                <h3 className="mt-5 text-2xl font-bold text-[#38251c] dark:text-white">
                  {loading ? "..." : stat.value}
                </h3>

                <p className="mt-1 text-xs text-[#96877b] dark:text-[#b6a496]">
                  {stat.subtitle}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* User and menu overview */}
      <section className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#ead9c8] bg-white p-6 dark:border-[#49372c] dark:bg-[#30251f]">
          <h2 className="text-lg font-bold text-[#38251c] dark:text-white">
            User Overview
          </h2>
          <p className="mt-1 text-sm text-[#96877b] dark:text-[#b6a496]">
            Breakdown of registered users.
          </p>

          <div className="mt-6 space-y-5">
            {[
              {
                label: "Customers",
                value: analytics?.users.customers ?? 0,
                color: "bg-blue-500",
              },
              {
                label: "Vendors",
                value: analytics?.users.vendors ?? 0,
                color: "bg-orange-500",
              },
              {
                label: "Admins",
                value: analytics?.users.admins ?? 0,
                color: "bg-purple-500",
              },
            ].map((item) => {
              const total = analytics?.users.total ?? 0;
              const percentage = total ? (item.value / total) * 100 : 0;

              return (
                <div key={item.label}>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="text-[#786f67] dark:text-[#c7b8a9]">
                      {item.label}
                    </span>
                    <span className="font-semibold text-[#38251c] dark:text-white">
                      {loading ? "..." : item.value}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[#f3e9df] dark:bg-[#49372c]">
                    <div
                      className={`h-full rounded-full ${item.color}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-[#ead9c8] bg-white p-6 dark:border-[#49372c] dark:bg-[#30251f]">
          <h2 className="text-lg font-bold text-[#38251c] dark:text-white">
            Menu Overview
          </h2>
          <p className="mt-1 text-sm text-[#96877b] dark:text-[#b6a496]">
            Vendor menu submission statistics.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-green-50 p-5 dark:bg-green-500/10">
              <CheckCircle2 className="text-green-600" size={23} />
              <h3 className="mt-3 text-2xl font-bold text-green-700 dark:text-green-400">
                {loading ? "..." : (analytics?.menu.approved ?? 0)}
              </h3>
              <p className="mt-1 text-sm text-green-700 dark:text-green-400">
                Approved items
              </p>
            </div>

            <div className="rounded-xl bg-orange-50 p-5 dark:bg-orange-500/10">
              <Clock className="text-orange-600" size={23} />
              <h3 className="mt-3 text-2xl font-bold text-orange-700 dark:text-orange-400">
                {loading ? "..." : (analytics?.menu.pending ?? 0)}
              </h3>
              <p className="mt-1 text-sm text-orange-700 dark:text-orange-400">
                Pending items
              </p>
            </div>
          </div>

          <p className="mt-4 text-sm text-[#786f67] dark:text-[#c7b8a9]">
            Total menu items:{" "}
            <strong className="text-[#38251c] dark:text-white">
              {loading ? "..." : (analytics?.menu.total ?? 0)}
            </strong>
          </p>

          <Link
            href="/dashboard/admin/menu"
            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#e65b35] hover:gap-3"
          >
            Review menu submissions <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Orders overview */}
      <section className="rounded-2xl border border-[#ead9c8] bg-white p-6 dark:border-[#49372c] dark:bg-[#30251f]">
        <h2 className="text-lg font-bold text-[#38251c] dark:text-white">
          Orders Overview
        </h2>
        <p className="mt-1 text-sm text-[#96877b] dark:text-[#b6a496]">
          Current order status across the platform.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {orderStatusCards.map((status) => {
            const Icon = status.icon;

            return (
              <div
                key={status.key}
                className="rounded-xl bg-[#fffaf3] p-4 dark:bg-[#211b18]"
              >
                <Icon size={20} className={status.color} />
                <p className="mt-3 text-2xl font-bold text-[#38251c] dark:text-white">
                  {loading
                    ? "..."
                    : (analytics?.orders.byStatus[status.key] ?? 0)}
                </p>
                <p className="mt-1 text-xs text-[#786f67] dark:text-[#c7b8a9]">
                  {status.label}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent transactions */}
      <section className="overflow-hidden rounded-2xl border border-[#ead9c8] bg-white dark:border-[#49372c] dark:bg-[#30251f]">
        <div className="flex items-center justify-between border-b border-[#ead9c8] p-5 dark:border-[#49372c]">
          <div>
            <h2 className="text-lg font-bold text-[#38251c] dark:text-white">
              Recent Transactions
            </h2>
            <p className="mt-1 text-sm text-[#96877b] dark:text-[#b6a496]">
              Latest vendor subscription payments.
            </p>
          </div>

          <Link
            href="/dashboard/admin/transactions"
            className="flex items-center gap-1 text-sm font-semibold text-[#e65b35] hover:gap-2"
          >
            View all <ArrowRight size={16} />
          </Link>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-[#96877b]">
            Loading transactions...
          </div>
        ) : !analytics?.recentTransactions.length ? (
          <div className="p-8 text-center text-sm text-[#96877b]">
            No transactions available yet.
          </div>
        ) : (
          <div className="divide-y divide-[#f1e7dd] dark:divide-[#49372c]">
            {analytics.recentTransactions.map((transaction) => (
              <div
                key={transaction._id}
                className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="font-semibold text-[#38251c] dark:text-white">
                    {transaction.vendorName || "Unknown Vendor"}
                  </p>
                  <p className="mt-1 text-xs text-[#96877b] dark:text-[#b6a496]">
                    {transaction.vendorEmail || "No email"} ·{" "}
                    {formatDate(transaction.createdAt)}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      transaction.status === "paid"
                        ? "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400"
                        : "bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-400"
                    }`}
                  >
                    {transaction.status}
                  </span>

                  <p className="font-bold text-[#38251c] dark:text-white">
                    {formatAmount(
                      transaction.amountCents,
                      transaction.currency,
                    )}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Quick navigation */}
      <section>
        <h2 className="mb-4 text-lg font-bold text-[#38251c] dark:text-white">
          Quick Management
        </h2>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {sections.map((section) => {
            const Icon = section.icon;

            return (
              <Link
                key={section.title}
                href={section.href}
                className="group rounded-2xl border border-[#ead9c8] bg-white p-6 transition hover:-translate-y-1 hover:border-[#e65b35]/50 hover:shadow-lg dark:border-[#49372c] dark:bg-[#30251f]"
              >
                <div className="flex items-center justify-between">
                  <div className={`rounded-xl p-3 ${section.color}`}>
                    <Icon size={24} />
                  </div>
                  <ArrowRight
                    size={19}
                    className="text-[#b6a496] transition group-hover:translate-x-1 group-hover:text-[#e65b35]"
                  />
                </div>

                <h3 className="mt-5 text-lg font-semibold text-[#38251c] dark:text-white">
                  {section.title}
                </h3>
                <p className="mt-2 text-sm text-[#786f67] dark:text-[#c7b8a9]">
                  {section.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
