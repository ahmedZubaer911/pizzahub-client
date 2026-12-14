"use client";

import Link from "next/link";
import { Users, ClipboardCheck, CreditCard } from "lucide-react";

const sections = [
  {
    title: "Manage Users",
    description: "View users and manage their roles.",
    href: "/dashboard/admin/users",
    icon: Users,
  },
  {
    title: "Menu Approvals",
    description: "Review vendor menu submissions.",
    href: "/dashboard/admin/menu",
    icon: ClipboardCheck,
  },
  {
    title: "Transactions",
    description: "View subscription transactions.",
    href: "/dashboard/admin/transactions",
    icon: CreditCard,
  },
];

export default function AdminDashboard() {
  return (
    <div className="min-h-screen bg-[#fffaf3] p-6 dark:bg-[#211b18]">
      <h1 className="text-3xl font-bold text-[#38251c] dark:text-white">
        Admin Dashboard
      </h1>
      <p className="mt-2 text-[#786f67] dark:text-[#c7b8a9]">
        Welcome back, Admin! Manage PizzaHub from here.
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {sections.map((section) => {
          const Icon = section.icon;

          return (
            <Link
              key={section.title}
              href={section.href}
              className="rounded-2xl border border-[#ead9c8] bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg dark:border-[#49372c] dark:bg-[#30251f]"
            >
              <Icon className="mb-4 h-8 w-8 text-[#e65b35]" />
              <h2 className="text-xl font-semibold text-[#38251c] dark:text-white">
                {section.title}
              </h2>
              <p className="mt-2 text-sm text-[#786f67] dark:text-[#c7b8a9]">
                {section.description}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
