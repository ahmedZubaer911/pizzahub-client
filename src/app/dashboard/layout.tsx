"use client";

import { Suspense, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  Store,
  Plus,
  ClipboardList,
  Crown,
  Users,
  ClipboardCheck,
  CreditCard,
  Home,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { authClient } from "@/lib/auth-client";

const roleRoutes: Record<string, string> = {
  customer: "/dashboard/customer",
  vendor: "/dashboard/vendor",
  admin: "/dashboard/admin",
};

type SidebarLink = {
  label: string;
  href: string;
  icon: LucideIcon;
};

const sidebarLinks: Record<string, SidebarLink[]> = {
  customer: [
    { label: "Overview", href: "/dashboard/customer", icon: LayoutDashboard },
    {
      label: "My Orders",
      href: "/dashboard/customer/orders",
      icon: ShoppingBag,
    },
  ],
  vendor: [
    { label: "Overview", href: "/dashboard/vendor", icon: LayoutDashboard },
    { label: "My Menu Items", href: "/dashboard/vendor/menu", icon: Store },
    {
      label: "Add Menu Item",
      href: "/dashboard/vendor/menu/add",
      icon: Plus,
    },
    {
      label: "Customer Orders",
      href: "/dashboard/vendor/orders",
      icon: ClipboardList,
    },
    {
      label: "Subscription",
      href: "/dashboard/vendor/subscription",
      icon: Crown,
    },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Manage Users", href: "/dashboard/admin/users", icon: Users },
    {
      label: "Menu Approvals",
      href: "/dashboard/admin/menu",
      icon: ClipboardCheck,
    },
    {
      label: "Order Management",
      href: "/dashboard/admin/orders",
      icon: ClipboardList,
    },
    {
      label: "Transactions",
      href: "/dashboard/admin/transactions",
      icon: CreditCard,
    },
  ],
};

function DashboardContent({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();
  const pathname = usePathname();

  const role = (session?.user as { role?: string } | undefined)?.role;
  const correctDashboard = role ? roleRoutes[role] : undefined;

  const isAllowed =
    !isPending &&
    !!session &&
    !!correctDashboard &&
    (pathname === correctDashboard ||
      pathname.startsWith(`${correctDashboard}/`));

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace("/login");
      return;
    }

    if (!correctDashboard) {
      router.replace("/");
      return;
    }

    if (!isAllowed) {
      router.replace(correctDashboard);
    }
  }, [isPending, session, correctDashboard, isAllowed, router]);

  const links: SidebarLink[] = role ? (sidebarLinks[role] ?? []) : [];

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-[#fffaf3] dark:bg-[#211b18]">
      <div className="mx-auto flex max-w-[1600px]">
        {/* Desktop Sidebar */}
        <aside
          className={`sticky top-20 hidden h-[calc(100vh-5rem)] w-64 shrink-0 flex-col border-r border-[#eee2d5] bg-white p-5 lg:flex dark:border-[#51443a] dark:bg-[#30241e] ${
            isAllowed ? "" : "lg:hidden"
          }`}
        >
          <div className="mb-7">
            <p className="text-xs font-bold uppercase tracking-wider text-[#c92f24] dark:text-[#ffad65]">
              {role} panel
            </p>
            <h2 className="mt-1 text-xl font-extrabold text-[#29231f] dark:text-[#fffaf3]">
              Dashboard
            </h2>
          </div>

          <nav className="space-y-1">
            {links.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href ||
                (item.href !== correctDashboard &&
                  pathname.startsWith(`${item.href}/`));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                    active
                      ? "bg-[#fff1df] text-[#c92f24] dark:bg-[#49372c] dark:text-[#ffad65]"
                      : "text-[#625951] hover:bg-[#fffaf3] hover:text-[#c92f24] dark:text-[#d1c5ba] dark:hover:bg-[#49372c] dark:hover:text-[#ffad65]"
                  }`}
                >
                  <Icon size={19} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Back to Home */}
          <div className="mt-auto border-t border-[#eee2d5] pt-5 dark:border-[#51443a]">
            <Link
              href="/"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-[#786f67] transition hover:bg-[#fffaf3] hover:text-[#c92f24] dark:text-[#c7b8a9] dark:hover:bg-[#49372c]"
            >
              <Home size={19} />
              Back to Home
            </Link>
          </div>
        </aside>

        {/* Dashboard Content */}
        <main className={`min-w-0 flex-1 ${isAllowed ? "" : "hidden"}`}>
          {children}
        </main>

        {!isAllowed && (
          <div className="flex min-h-[60vh] flex-1 items-center justify-center">
            <p className="text-sm font-medium text-[#786f67] dark:text-[#c7b8a9]">
              Checking your access...
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center bg-[#fffaf3] dark:bg-[#211b18]">
          <p className="text-sm font-medium text-[#786f67] dark:text-[#c7b8a9]">
            Loading dashboard...
          </p>
        </div>
      }
    >
      <DashboardContent>{children}</DashboardContent>
    </Suspense>
  );
}
