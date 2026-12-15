"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  CreditCard,
  DollarSign,
  Search,
  TrendingUp,
  RefreshCw,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

interface Transaction {
  _id: string;
  vendorId: string;
  vendorName?: string;
  vendorEmail?: string;
  amountCents: number;
  currency: string;
  status: string;
  paymentType: string;
  description: string;
  stripeInvoiceId: string;
  stripePaymentIntentId?: string | null;
  stripeSubscriptionId?: string;
  createdAt: string;
}

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  const fetchTransactions = async (showToast = false) => {
    try {
      setLoading(true);
      setError("");

      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error("Please log in again.");
      }

      const response = await fetch(`${API_URL}/api/admin/transactions`, {
        headers: {
          Authorization: `Bearer ${data.token}`,
        },
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load transactions.");
      }

      setTransactions(result.transactions || []);

      if (showToast) {
        toast.success("Transactions refreshed successfully!");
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
  };

  useEffect(() => {
    let active = true;

    const loadTransactions = async () => {
      try {
        const { data, error } = await authClient.token();

        if (error || !data?.token) {
          throw new Error("Please log in again.");
        }

        const response = await fetch(`${API_URL}/api/admin/transactions`, {
          headers: {
            Authorization: `Bearer ${data.token}`,
          },
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load transactions.");
        }

        if (active) {
          setTransactions(result.transactions || []);
        }
      } catch (err) {
        if (active) {
          const errorMessage =
            err instanceof Error ? err.message : "Something went wrong.";

          setError(errorMessage);
          toast.error(errorMessage);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadTransactions();

    return () => {
      active = false;
    };
  }, [API_URL]);

  const filteredTransactions = useMemo(() => {
    const query = search.toLowerCase().trim();

    if (!query) return transactions;

    return transactions.filter((transaction) =>
      [
        transaction.vendorName,
        transaction.vendorEmail,
        transaction.stripeInvoiceId,
        transaction.status,
        transaction.paymentType,
      ]
        .filter(Boolean)
        .some((value) => value!.toLowerCase().includes(query)),
    );
  }, [transactions, search]);

  const paidTransactions = transactions.filter(
    (transaction) => transaction.status === "paid",
  );

  const totalRevenue = paidTransactions.reduce(
    (total, transaction) => total + transaction.amountCents,
    0,
  );

  const formatAmount = (amount: number, currency: string) =>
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

  return (
    <div className="min-h-screen w-full space-y-8 bg-gray-50 px-5 py-8 sm:px-8 lg:px-10 xl:px-12 dark:bg-gray-950">
      {/* Header */}
      <div>
        <p className="text-sm font-medium text-orange-600">Administration</p>
        <h1 className="mt-1 text-3xl font-bold text-gray-900 dark:text-white">
          Transactions
        </h1>
        <p className="mt-2 text-gray-500 dark:text-gray-400">
          Monitor vendor subscription payments and revenue.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Total Revenue
            </p>
            <DollarSign className="text-green-600" size={22} />
          </div>
          <h2 className="mt-3 text-2xl font-bold text-gray-900 dark:text-white">
            {formatAmount(totalRevenue, paidTransactions[0]?.currency || "usd")}
          </h2>
          <p className="mt-1 text-xs text-gray-500">From successful payments</p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Total Transactions
            </p>
            <CreditCard className="text-orange-600" size={22} />
          </div>
          <h2 className="mt-3 text-2xl font-bold text-gray-900 dark:text-white">
            {transactions.length}
          </h2>
          <p className="mt-1 text-xs text-gray-500">All recorded payments</p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Successful Payments
            </p>
            <TrendingUp className="text-blue-600" size={22} />
          </div>
          <h2 className="mt-3 text-2xl font-bold text-gray-900 dark:text-white">
            {paidTransactions.length}
          </h2>
          <p className="mt-1 text-xs text-gray-500">Payments marked as paid</p>
        </div>
      </div>

      {/* Transactions table */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="flex flex-col gap-4 border-b border-gray-200 p-5 dark:border-gray-800 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Payment History
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {filteredTransactions.length} transaction(s) found
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <div className="relative w-full sm:max-w-xs">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search vendor or invoice..."
                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-orange-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
            </div>

            <button
              type="button"
              onClick={() => fetchTransactions(true)}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-gray-500">
            <RefreshCw size={18} className="animate-spin" />
            Loading transactions...
          </div>
        ) : error ? (
          <div className="py-16 text-center">
            <p className="text-red-500">{error}</p>
          </div>
        ) : filteredTransactions.length === 0 ? (
          <div className="py-16 text-center">
            <CreditCard size={36} className="mx-auto mb-3 text-gray-400" />
            <p className="font-medium text-gray-700 dark:text-gray-300">
              No transactions found
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Transactions will appear here after successful payments.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-800/60 dark:text-gray-400">
                <tr>
                  <th className="px-5 py-4">Vendor</th>
                  <th className="px-5 py-4">Invoice ID</th>
                  <th className="px-5 py-4">Type</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {filteredTransactions.map((transaction) => (
                  <tr
                    key={transaction._id}
                    className="transition hover:bg-orange-50/50 dark:hover:bg-gray-800/50"
                  >
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-900 dark:text-white">
                        {transaction.vendorName || "Unknown Vendor"}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {transaction.vendorEmail || "No email"}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span className="font-mono text-xs text-gray-600 dark:text-gray-400">
                        {transaction.stripeInvoiceId
                          ? `${transaction.stripeInvoiceId.slice(0, 16)}...`
                          : "—"}
                      </span>
                    </td>

                    <td className="px-5 py-4 capitalize text-gray-600 dark:text-gray-300">
                      {transaction.paymentType || "Subscription"}
                    </td>

                    <td className="px-5 py-4 font-semibold text-gray-900 dark:text-white">
                      {formatAmount(
                        transaction.amountCents,
                        transaction.currency || "usd",
                      )}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-gray-600 dark:text-gray-400">
                      {formatDate(transaction.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                          transaction.status === "paid"
                            ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                            : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                        }`}
                      >
                        {transaction.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
