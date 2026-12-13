"use client";

import Link from "next/link";
import { ArrowUpRight, ShoppingBag, UserRound } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import DashboardStats from "@/components/dashboard/customer/DashboardStats";
import RecentOrders from "@/components/dashboard/customer/RecentOrders";

export default function CustomerDashboardPage() {
  const { data: session, isPending } = authClient.useSession();

  const userName = session?.user?.name || "there";

  return (
    <main className="min-h-screen bg-[#fffaf3] px-4 py-10 dark:bg-[#211b18] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Welcome Section */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-[#c92f24] dark:text-[#ffad65]">
              Customer Dashboard
            </p>

            <h1 className="mt-2 text-3xl font-extrabold text-[#29231f] dark:text-[#fffaf3] sm:text-4xl">
              {isPending ? "Welcome back!" : `Welcome back, ${userName}!`}
            </h1>

            <p className="mt-2 text-sm text-[#786f67] dark:text-[#c7b8a9]">
              Manage your orders and discover your next favorite pizza.
            </p>
          </div>

          <Link
            href="/menu"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#c92f24] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#a9231b]"
          >
            Browse Menu <ArrowUpRight size={17} />
          </Link>
        </div>

        {/* Statistics */}
        <DashboardStats />

        {/* Quick Actions */}
        <section className="mt-10">
          <h2 className="mb-5 text-xl font-bold text-[#29231f] dark:text-[#fffaf3]">
            Quick Actions
          </h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <Link
              href="/menu"
              className="group flex items-center gap-4 rounded-2xl border border-[#eee2d5] bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg dark:border-[#51443a] dark:bg-[#30241e]"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#fff1df] text-[#c92f24] dark:bg-[#49372c] dark:text-[#ffad65]">
                <ShoppingBag size={23} />
              </div>

              <div className="flex-1">
                <h3 className="font-bold text-[#29231f] dark:text-[#fffaf3]">
                  Explore Menu
                </h3>
                <p className="mt-1 text-sm text-[#786f67] dark:text-[#c7b8a9]">
                  Discover delicious pizzas.
                </p>
              </div>

              <ArrowUpRight className="text-[#786f67] transition group-hover:text-[#c92f24]" />
            </Link>

            <Link
              href="/dashboard/customer/profile"
              className="group flex items-center gap-4 rounded-2xl border border-[#eee2d5] bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg dark:border-[#51443a] dark:bg-[#30241e]"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#fff1df] text-[#c92f24] dark:bg-[#49372c] dark:text-[#ffad65]">
                <UserRound size={23} />
              </div>

              <div className="flex-1">
                <h3 className="font-bold text-[#29231f] dark:text-[#fffaf3]">
                  My Profile
                </h3>
                <p className="mt-1 text-sm text-[#786f67] dark:text-[#c7b8a9]">
                  Manage your account information.
                </p>
              </div>

              <ArrowUpRight className="text-[#786f67] transition group-hover:text-[#c92f24]" />
            </Link>
          </div>
        </section>

        {/* Recent Orders */}
        <div className="mt-10">
          <RecentOrders />
        </div>
      </div>
    </main>
  );
}
