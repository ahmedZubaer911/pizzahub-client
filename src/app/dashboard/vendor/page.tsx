"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Store,
  ClipboardList,
  Clock,
  CheckCircle,
  ArrowUpRight,
  UtensilsCrossed,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface MenuItem {
  _id: string;
  itemName: string;
  category: string;
  price: number;
  status: string;
  images?: string[];
}

export default function VendorDashboardPage() {
  const { data: session, isPending } = authClient.useSession();

  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = session?.user as
    | { name?: string; businessName?: string; subscriptionPlan?: string }
    | undefined;

  useEffect(() => {
    const loadMenuItems = async () => {
      try {
        const { data, error: tokenError } = await authClient.token();

        if (tokenError || !data?.token) {
          throw new Error("Authentication failed. Please sign in again.");
        }

        const response = await fetch(`${API_URL}/api/menu/my-menu`, {
          headers: {
            Authorization: `Bearer ${data.token}`,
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

  const totalItems = menuItems.length;
  const approvedItems = menuItems.filter(
    (item) => item.status === "approved",
  ).length;
  const pendingItems = menuItems.filter(
    (item) => item.status === "pending",
  ).length;

  const stats = [
    {
      label: "Total Menu Items",
      value: totalItems,
      icon: Store,
      description: "Your listed items",
    },
    {
      label: "Approved Items",
      value: approvedItems,
      icon: CheckCircle,
      description: "Visible to customers",
    },
    {
      label: "Pending Approval",
      value: pendingItems,
      icon: Clock,
      description: "Waiting for admin review",
    },
  ];

  return (
    <main className="min-h-screen bg-[#fffaf3] px-4 py-10 dark:bg-[#211b18] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-[#c92f24] dark:text-[#ffad65]">
              Vendor Dashboard
            </p>

            <h1 className="mt-2 text-3xl font-extrabold text-[#29231f] dark:text-[#fffaf3] sm:text-4xl">
              {isPending
                ? "Welcome back!"
                : `Welcome back, ${user?.businessName || user?.name || "Vendor"}!`}
            </h1>

            <p className="mt-2 text-sm text-[#786f67] dark:text-[#c7b8a9]">
              Manage your restaurant, menu items, and customer orders.
            </p>
          </div>

          <Link
            href="/dashboard/vendor/menu/add"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#c92f24] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#a9231b]"
          >
            <Plus size={18} />
            Add Menu Item
          </Link>
        </div>

        <section className="mb-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-[#eee2d5] bg-white p-6 shadow-sm dark:border-[#51443a] dark:bg-[#302721]"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-[#786f67] dark:text-[#c7b8a9]">
                      {stat.label}
                    </p>

                    <p className="mt-3 text-3xl font-extrabold text-[#29231f] dark:text-[#fffaf3]">
                      {loading ? "—" : stat.value}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#fff0e5] p-3 text-[#c92f24] dark:bg-[#493126] dark:text-[#ffad65]">
                    <Icon size={23} />
                  </div>
                </div>

                <p className="mt-3 text-xs text-[#94877c] dark:text-[#b6a596]">
                  {stat.description}
                </p>
              </div>
            );
          })}
        </section>

        {error && (
          <div className="mb-8 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
            {error}
          </div>
        )}

        <section className="mb-10">
          <h2 className="mb-5 text-xl font-bold text-[#29231f] dark:text-[#fffaf3]">
            Quick Actions
          </h2>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <Link
              href="/dashboard/vendor/menu"
              className="group rounded-2xl border border-[#eee2d5] bg-white p-6 transition hover:-translate-y-1 hover:border-[#c92f24] dark:border-[#51443a] dark:bg-[#302721]"
            >
              <UtensilsCrossed
                className="mb-4 text-[#c92f24] dark:text-[#ffad65]"
                size={25}
              />
              <h3 className="font-bold text-[#29231f] dark:text-[#fffaf3]">
                Manage Menu
              </h3>
              <p className="mt-2 text-sm text-[#786f67] dark:text-[#c7b8a9]">
                View, edit, and remove your menu items.
              </p>
              <ArrowUpRight
                className="mt-4 text-[#c92f24] transition group-hover:translate-x-1 group-hover:-translate-y-1"
                size={19}
              />
            </Link>

            <Link
              href="/dashboard/vendor/menu/add"
              className="group rounded-2xl border border-[#eee2d5] bg-white p-6 transition hover:-translate-y-1 hover:border-[#c92f24] dark:border-[#51443a] dark:bg-[#302721]"
            >
              <Plus
                className="mb-4 text-[#c92f24] dark:text-[#ffad65]"
                size={25}
              />
              <h3 className="font-bold text-[#29231f] dark:text-[#fffaf3]">
                Add New Item
              </h3>
              <p className="mt-2 text-sm text-[#786f67] dark:text-[#c7b8a9]">
                Add another delicious item to your menu.
              </p>
              <ArrowUpRight
                className="mt-4 text-[#c92f24] transition group-hover:translate-x-1 group-hover:-translate-y-1"
                size={19}
              />
            </Link>

            <Link
              href="/dashboard/vendor/orders"
              className="group rounded-2xl border border-[#eee2d5] bg-white p-6 transition hover:-translate-y-1 hover:border-[#c92f24] dark:border-[#51443a] dark:bg-[#302721]"
            >
              <ClipboardList
                className="mb-4 text-[#c92f24] dark:text-[#ffad65]"
                size={25}
              />
              <h3 className="font-bold text-[#29231f] dark:text-[#fffaf3]">
                Customer Orders
              </h3>
              <p className="mt-2 text-sm text-[#786f67] dark:text-[#c7b8a9]">
                View and manage incoming customer orders.
              </p>
              <ArrowUpRight
                className="mt-4 text-[#c92f24] transition group-hover:translate-x-1 group-hover:-translate-y-1"
                size={19}
              />
            </Link>
          </div>
        </section>

        <section className="rounded-2xl border border-[#eee2d5] bg-white p-6 dark:border-[#51443a] dark:bg-[#302721]">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-[#29231f] dark:text-[#fffaf3]">
              Recent Menu Items
            </h2>

            <Link
              href="/dashboard/vendor/menu"
              className="text-sm font-semibold text-[#c92f24] hover:underline dark:text-[#ffad65]"
            >
              View All
            </Link>
          </div>

          {loading ? (
            <p className="py-6 text-center text-sm text-[#786f67] dark:text-[#c7b8a9]">
              Loading menu items...
            </p>
          ) : menuItems.length === 0 ? (
            <div className="py-8 text-center">
              <Store className="mx-auto mb-3 text-[#94877c]" size={35} />
              <p className="font-semibold text-[#29231f] dark:text-[#fffaf3]">
                No menu items yet
              </p>
              <p className="mt-1 text-sm text-[#786f67] dark:text-[#c7b8a9]">
                Add your first menu item to get started.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#eee2d5] dark:divide-[#51443a]">
              {menuItems.slice(0, 5).map((item) => (
                <div
                  key={item._id}
                  className="flex flex-wrap items-center justify-between gap-3 py-4"
                >
                  <div>
                    <p className="font-semibold text-[#29231f] dark:text-[#fffaf3]">
                      {item.itemName}
                    </p>
                    <p className="mt-1 text-xs text-[#786f67] dark:text-[#c7b8a9]">
                      {item.category} · ৳{item.price}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                      item.status === "approved"
                        ? "bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-300"
                        : "bg-orange-100 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
