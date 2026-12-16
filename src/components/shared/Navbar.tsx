"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  ShoppingBag,
  ShoppingCart,
  Store,
  X,
  Crown,
} from "lucide-react";
import { toast } from "sonner";
import ThemeToggle from "./ThemeToggle";
import { authClient } from "@/lib/auth-client";
import { useCart } from "@/context/CartContext";

const navigation = [
  { label: "Home", href: "/" },
  { label: "Browse Menu", href: "/menu" },
];

export default function Navbar() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const { cartCount, clearCart } = useCart();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const user = session?.user as
    | {
        id: string;
        name: string;
        email: string;
        image?: string | null;
        role?: string;
        businessName?: string;
      }
    | undefined;

  const role = user?.role;

  const dashboardLinks =
    role === "vendor"
      ? [
          {
            label: "Dashboard",
            href: "/dashboard/vendor",
            icon: LayoutDashboard,
          },
          {
            label: "My Menu Items",
            href: "/dashboard/vendor/menu",
            icon: Store,
          },
          {
            label: "Add Menu Item",
            href: "/dashboard/vendor/menu/add",
            icon: ShoppingBag,
          },
          {
            label: "Customer Orders",
            href: "/dashboard/vendor/orders",
            icon: ShoppingBag,
          },
          {
            label: "Subscription",
            href: "/dashboard/vendor/subscription",
            icon: Crown,
          },
        ]
      : role === "admin"
        ? [
            {
              label: "Admin Dashboard",
              href: "/dashboard/admin",
              icon: LayoutDashboard,
            },
            {
              label: "Manage Users",
              href: "/dashboard/admin/users",
              icon: ShoppingBag,
            },
            {
              label: "Menu Approvals",
              href: "/dashboard/admin/menu",
              icon: Store,
            },
            {
              label: "Order Management",
              href: "/dashboard/admin/orders",
              icon: ShoppingBag,
            },
            {
              label: "Transactions",
              href: "/dashboard/admin/transactions",
              icon: Crown,
            },
          ]
        : [
            {
              label: "My Dashboard",
              href: "/dashboard/customer",
              icon: LayoutDashboard,
            },
            {
              label: "My Orders",
              href: "/dashboard/customer/orders",
              icon: ShoppingBag,
            },
          ];

  const handleSignOut = async () => {
    setSigningOut(true);

    try {
      const result = await authClient.signOut();

      if (result.error) {
        throw new Error(result.error.message || "Failed to sign out.");
      }
      clearCart();

      setDropdownOpen(false);
      setMobileMenuOpen(false);

      toast.success("Signed out successfully!");

      router.push("/");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setSigningOut(false);
    }
  };

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[#eee2d5] bg-[#fffaf3]/95 backdrop-blur-md transition-colors dark:border-[#51443a] dark:bg-[#211b18]/95">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link
          href="/"
          onClick={closeMobileMenu}
          className="flex shrink-0 items-center gap-2"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#c92f24] text-2xl sm:h-11 sm:w-11">
            🍕
          </span>

          <span className="text-xl font-extrabold tracking-tight text-[#29231f] sm:text-2xl dark:text-[#fffaf3]">
            Pizza<span className="text-[#c92f24] dark:text-[#f49a36]">Hub</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-6 lg:flex xl:gap-9">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-semibold text-[#625951] transition hover:text-[#c92f24] dark:text-[#d1c5ba] dark:hover:text-[#f49a36]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Right Side Controls */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {/* Shopping Cart */}
          {/* Shopping Cart */}
          {!user || role === "customer" ? (
            <Link
              href="/cart"
              className="relative rounded-full p-2 text-[#29231f] transition hover:bg-[#fff1df] dark:text-[#fffaf3] dark:hover:bg-[#49372c]"
              aria-label={`Shopping cart with ${cartCount} items`}
            >
              <ShoppingCart size={22} />

              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#c92f24] px-1 text-[10px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </Link>
          ) : user ? (
            <span
              className="cursor-not-allowed rounded-full p-2 text-[#b9afa5] dark:text-[#786f67]"
              title="Ordering is available for customers only"
              aria-label="Shopping cart disabled for your account"
            >
              <ShoppingCart size={22} />
            </span>
          ) : null}
          {/* Theme Toggle - Always Visible */}
          <ThemeToggle />

          {/* Authentication */}
          {isPending ? (
            <div className="hidden h-10 w-24 animate-pulse rounded-full bg-[#eee2d5] lg:block dark:bg-[#51443a]" />
          ) : user ? (
            /* Desktop Profile Dropdown */
            <div className="relative hidden lg:block">
              <button
                type="button"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 rounded-full border border-[#eee2d5] bg-white px-3 py-2 transition hover:border-[#c92f24] dark:border-[#51443a] dark:bg-[#30241e]"
              >
                {user.image ? (
                  <Image
                    src={user.image}
                    alt={user.name || "Profile"}
                    width={32}
                    height={32}
                    unoptimized
                    className="h-8 w-8 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#c92f24] text-sm font-bold text-white">
                    {user.name?.charAt(0).toUpperCase() || "U"}
                  </span>
                )}

                <ChevronDown size={16} className="text-[#786f67]" />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 top-14 w-60 overflow-hidden rounded-2xl border border-[#eee2d5] bg-white py-2 shadow-xl dark:border-[#51443a] dark:bg-[#30241e]">
                  {/* Profile Information */}
                  <div className="border-b border-[#eee2d5] px-4 py-3 dark:border-[#51443a]">
                    <p className="truncate text-sm font-bold text-[#29231f] dark:text-[#fffaf3]">
                      {user.name}
                    </p>

                    <p className="truncate text-xs text-[#786f67] dark:text-[#c7b8a9]">
                      {user.email}
                    </p>

                    <span className="mt-2 inline-block rounded-full bg-[#fff1df] px-2.5 py-1 text-xs font-semibold capitalize text-[#c92f24] dark:bg-[#49372c] dark:text-[#ffad65]">
                      {role || "customer"}
                    </span>
                  </div>

                  {/* Dashboard Link */}
                  <Link
                    href={dashboardLinks[0].href}
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-[#625951] transition hover:bg-[#fffaf3] hover:text-[#c92f24] dark:text-[#d1c5ba] dark:hover:bg-[#49372c] dark:hover:text-[#ffad65]"
                  >
                    <LayoutDashboard size={17} />
                    Dashboard
                  </Link>

                  <Link
                    href="/profile"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-[#625951] transition hover:bg-[#fffaf3] hover:text-[#c92f24] dark:text-[#d1c5ba] dark:hover:bg-[#49372c] dark:hover:text-[#ffad65]"
                  >
                    <LayoutDashboard size={17} />
                    Profile Settings
                  </Link>

                  {/* Sign Out */}
                  <button
                    type="button"
                    onClick={handleSignOut}
                    disabled={signingOut}
                    className="flex w-full items-center gap-3 border-t border-[#eee2d5] px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50 dark:border-[#51443a] dark:hover:bg-[#49302a]"
                  >
                    <LogOut size={17} />
                    {signingOut ? "Signing out..." : "Sign Out"}
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* Desktop Authentication Links */
            <div className="hidden items-center gap-5 lg:flex">
              <Link
                href="/login"
                className="text-sm font-semibold text-[#29231f] transition hover:text-[#c92f24] dark:text-[#fffaf3] dark:hover:text-[#f49a36]"
              >
                Sign In
              </Link>

              <Link
                href="/register"
                className="rounded-full bg-[#c92f24] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#a9231b]"
              >
                Get Started
              </Link>
            </div>
          )}

          {/* Mobile / Tablet Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-lg p-2 text-[#29231f] transition hover:bg-[#fff1df] dark:text-[#fffaf3] dark:hover:bg-[#49372c] lg:hidden"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Navigation */}
      {mobileMenuOpen && (
        <div className="border-t border-[#eee2d5] bg-[#fffaf3] px-5 py-5 dark:border-[#51443a] dark:bg-[#211b18] lg:hidden">
          {/* Profile Information */}
          {!isPending && user && (
            <div className="mb-4 flex items-center gap-3 border-b border-[#eee2d5] pb-5 dark:border-[#51443a]">
              {user.image ? (
                <Image
                  src={user.image}
                  alt={user.name || "Profile"}
                  width={48}
                  height={48}
                  unoptimized
                  className="h-12 w-12 shrink-0 rounded-full object-cover"
                />
              ) : (
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#c92f24] text-lg font-bold text-white">
                  {user.name?.charAt(0).toUpperCase() || "U"}
                </span>
              )}

              <div className="min-w-0">
                <p className="truncate font-bold text-[#29231f] dark:text-[#fffaf3]">
                  {user.name}
                </p>

                <p className="truncate text-xs text-[#786f67] dark:text-[#c7b8a9]">
                  {user.email}
                </p>

                <span className="mt-1 inline-block rounded-full bg-[#fff1df] px-2.5 py-1 text-xs font-semibold capitalize text-[#c92f24] dark:bg-[#49372c] dark:text-[#ffad65]">
                  {role || "customer"}
                </span>
              </div>
            </div>
          )}

          {/* Main Navigation */}
          <nav className="flex flex-col gap-1">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMobileMenu}
                className="rounded-xl px-4 py-3 text-sm font-semibold text-[#625951] transition hover:bg-[#fff1df] hover:text-[#c92f24] dark:text-[#d1c5ba] dark:hover:bg-[#49372c] dark:hover:text-[#ffad65]"
              >
                {item.label}
              </Link>
            ))}

            {/* Mobile Cart Link */}
            {(!user || role === "customer") && (
              <Link
                href="/cart"
                onClick={closeMobileMenu}
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-[#625951] transition hover:bg-[#fff1df] hover:text-[#c92f24] dark:text-[#d1c5ba] dark:hover:bg-[#49372c] dark:hover:text-[#ffad65]"
              >
                <ShoppingCart size={18} />
                Shopping Cart ({cartCount})
              </Link>
            )}
          </nav>

          {/* Account Options */}
          {!isPending && user && (
            <div className="mt-3 border-t border-[#eee2d5] pt-3 dark:border-[#51443a]">
              {dashboardLinks.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={closeMobileMenu}
                    className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-[#625951] transition hover:bg-[#fff1df] hover:text-[#c92f24] dark:text-[#d1c5ba] dark:hover:bg-[#49372c] dark:hover:text-[#ffad65]"
                  >
                    <Icon size={17} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          )}

          {!isPending && user && (
            <Link
              href="/profile"
              onClick={closeMobileMenu}
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-[#625951] transition hover:bg-[#fff1df] hover:text-[#c92f24] dark:text-[#d1c5ba] dark:hover:bg-[#49372c] dark:hover:text-[#ffad65]"
            >
              <LayoutDashboard size={17} />
              Profile Settings
            </Link>
          )}

          {/* Sign Out / Authentication */}
          {!isPending && user ? (
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="mt-3 flex w-full items-center gap-3 rounded-xl border-t border-[#eee2d5] px-4 py-4 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50 dark:border-[#51443a] dark:hover:bg-[#49302a]"
            >
              <LogOut size={17} />
              {signingOut ? "Signing out..." : "Sign Out"}
            </button>
          ) : !isPending ? (
            <div className="mt-3 flex flex-col gap-3 border-t border-[#eee2d5] pt-4 dark:border-[#51443a]">
              <Link
                href="/login"
                onClick={closeMobileMenu}
                className="rounded-xl border border-[#eee2d5] px-4 py-3 text-center text-sm font-semibold text-[#29231f] dark:border-[#51443a] dark:text-[#fffaf3]"
              >
                Sign In
              </Link>

              <Link
                href="/register"
                onClick={closeMobileMenu}
                className="rounded-xl bg-[#c92f24] px-4 py-3 text-center text-sm font-bold text-white"
              >
                Get Started
              </Link>
            </div>
          ) : null}
        </div>
      )}
    </header>
  );
}
