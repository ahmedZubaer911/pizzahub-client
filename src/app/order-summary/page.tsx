"use client";

import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import type { MenuItem } from "@/components/menu/MenuCard";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const CHECKOUT_KEY = "pizzahub-checkout-items";

function OrderSummaryContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const itemId = searchParams.get("itemId");

  const { data: session, isPending } = authClient.useSession();

  const [item, setItem] = useState<MenuItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [selected, setSelected] = useState(true);

  const user = session?.user as
    | {
        id: string;
        role?: string;
      }
    | undefined;

  useEffect(() => {
    if (!isPending && !session) {
      router.replace("/login");
    }
  }, [isPending, session, router]);

  useEffect(() => {
    if (!isPending && user && user.role !== "customer") {
      router.replace("/");
    }
  }, [isPending, user, router]);

  useEffect(() => {
    let active = true;

    const fetchItem = async () => {
      if (!itemId) {
        setError("No menu item was selected.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/api/menu/${itemId}`);
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load menu item.");
        }

        if (active) {
          setItem(result.data);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Something went wrong.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    if (!isPending && session && user?.role === "customer") {
      void fetchItem();
    }

    return () => {
      active = false;
    };
  }, [itemId, isPending, session, user?.role]);

  const increaseQuantity = () => {
    setQuantity((previous) => Math.min(previous + 1, 20));
  };

  const decreaseQuantity = () => {
    setQuantity((previous) => Math.max(previous - 1, 1));
  };

  const subtotal = item ? item.price * quantity : 0;

  const handleContinue = () => {
    if (!item || !selected) return;

    const checkoutItems = [
      {
        menuItemId: item._id,
        quantity,
      },
    ];

    sessionStorage.setItem(CHECKOUT_KEY, JSON.stringify(checkoutItems));

    router.push("/checkout?source=direct");
  };

  if (isPending || (!session && !isPending) || loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#fffaf3] dark:bg-[#211b18]">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#f3c5a5] border-t-[#c92f24]" />
      </div>
    );
  }

  if (user?.role !== "customer") {
    return null;
  }

  if (error || !item) {
    return (
      <section className="flex min-h-[70vh] flex-col items-center justify-center bg-[#fffaf3] px-4 text-center dark:bg-[#211b18]">
        <ShoppingBag size={48} className="text-[#c92f24] dark:text-[#ffad65]" />

        <h1 className="mt-5 text-2xl font-bold text-[#29231f] dark:text-[#fffaf3]">
          Order Summary Unavailable
        </h1>

        <p className="mt-2 text-sm text-[#786f67] dark:text-[#c7b8a9]">
          {error || "We couldn't find this menu item."}
        </p>

        <Link
          href="/menu"
          className="mt-6 rounded-xl bg-[#c92f24] px-5 py-3 text-sm font-semibold text-white hover:bg-[#a9231b]"
        >
          Browse Menu
        </Link>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-[#fffaf3] px-4 py-12 dark:bg-[#211b18] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        {/* Back Navigation */}
        <Link
          href={`/menu/${item._id}`}
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-[#786f67] transition hover:text-[#c92f24] dark:text-[#c7b8a9] dark:hover:text-[#ffad65]"
        >
          <ArrowLeft size={17} />
          Back to Menu Details
        </Link>

        {/* Heading */}
        <div className="mb-8">
          <span className="text-sm font-bold uppercase tracking-wider text-[#c92f24] dark:text-[#ffad65]">
            Your Order
          </span>

          <h1 className="mt-2 text-3xl font-extrabold text-[#29231f] dark:text-[#fffaf3] sm:text-4xl">
            Order Summary
          </h1>

          <p className="mt-2 text-[#786f67] dark:text-[#c7b8a9]">
            Review your selected item and quantity before checkout.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          {/* Selected Items */}
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#29231f] dark:text-[#fffaf3]">
                Selected Items
              </h2>

              <span className="text-sm text-[#786f67] dark:text-[#c7b8a9]">
                {selected ? "1 item" : "0 items"}
              </span>
            </div>

            <div className="rounded-2xl border border-[#eee2d5] bg-white p-5 dark:border-[#51443a] dark:bg-[#382820]">
              <div className="flex flex-col gap-5 sm:flex-row">
                {/* Item Image */}
                <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#fff1df] dark:bg-[#49372c] sm:w-36">
                  {item.images?.length > 0 ? (
                    <Image
                      src={item.images[0]}
                      alt={item.itemName}
                      fill
                      sizes="144px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <ShoppingBag size={40} className="text-[#c92f24]" />
                    </div>
                  )}
                </div>

                {/* Item Information */}
                <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-xs font-bold uppercase text-[#c92f24] dark:text-[#ffad65]">
                          {item.category}
                        </span>

                        <Link
                          href={`/menu/${item._id}`}
                          className="mt-1 block text-lg font-bold text-[#29231f] hover:text-[#c92f24] dark:text-[#fffaf3] dark:hover:text-[#ffad65]"
                        >
                          {item.itemName}
                        </Link>

                        <p className="mt-1 line-clamp-2 text-sm text-[#786f67] dark:text-[#c7b8a9]">
                          {item.description}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelected(false)}
                        aria-label="Remove item from this order"
                        title="Remove from this order"
                        className="rounded-lg p-2 text-[#c92f24] transition hover:bg-[#fff1df] dark:hover:bg-[#49372c]"
                      >
                        <Trash2 size={19} />
                      </button>
                    </div>

                    <p className="mt-3 font-bold text-[#c92f24] dark:text-[#ffad65]">
                      ৳{item.price} each
                    </p>
                  </div>

                  {/* Quantity Controls */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 rounded-xl border border-[#eee2d5] p-1 dark:border-[#51443a]">
                      <button
                        type="button"
                        onClick={decreaseQuantity}
                        disabled={!selected || quantity <= 1}
                        aria-label="Decrease quantity"
                        className="rounded-lg p-2 text-[#786f67] transition hover:bg-[#fff1df] disabled:cursor-not-allowed disabled:opacity-40 dark:text-[#c7b8a9] dark:hover:bg-[#49372c]"
                      >
                        <Minus size={16} />
                      </button>

                      <span className="min-w-6 text-center font-bold text-[#29231f] dark:text-[#fffaf3]">
                        {quantity}
                      </span>

                      <button
                        type="button"
                        onClick={increaseQuantity}
                        disabled={!selected || quantity >= 20}
                        aria-label="Increase quantity"
                        className="rounded-lg p-2 text-[#786f67] transition hover:bg-[#fff1df] disabled:cursor-not-allowed disabled:opacity-40 dark:text-[#c7b8a9] dark:hover:bg-[#49372c]"
                      >
                        <Plus size={16} />
                      </button>
                    </div>

                    <p className="font-bold text-[#29231f] dark:text-[#fffaf3]">
                      ৳{selected ? subtotal : 0}
                    </p>
                  </div>
                </div>
              </div>

              {!selected && (
                <div className="mt-5 flex flex-col gap-3 rounded-xl bg-[#fff1df] p-4 dark:bg-[#49372c] sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm font-medium text-[#a9231b] dark:text-[#ffad65]">
                    This item is excluded from your order.
                  </p>

                  <button
                    type="button"
                    onClick={() => setSelected(true)}
                    className="text-sm font-bold text-[#c92f24] underline dark:text-[#ffad65]"
                  >
                    Add it back
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Order Overview */}
          <aside className="h-fit rounded-2xl border border-[#eee2d5] bg-white p-6 dark:border-[#51443a] dark:bg-[#382820]">
            <h2 className="text-xl font-bold text-[#29231f] dark:text-[#fffaf3]">
              Order Overview
            </h2>

            <div className="mt-6 space-y-4 text-sm">
              <div className="flex justify-between gap-3 text-[#786f67] dark:text-[#c7b8a9]">
                <span>Selected items</span>
                <span>{selected ? 1 : 0}</span>
              </div>

              <div className="flex justify-between gap-3 text-[#786f67] dark:text-[#c7b8a9]">
                <span>Total quantity</span>
                <span>{selected ? quantity : 0}</span>
              </div>

              <div className="flex justify-between gap-3 text-[#786f67] dark:text-[#c7b8a9]">
                <span>Subtotal</span>
                <span>৳{selected ? subtotal : 0}</span>
              </div>

              <div className="flex justify-between gap-3 text-[#786f67] dark:text-[#c7b8a9]">
                <span>Delivery fee</span>
                <span>Calculated at checkout</span>
              </div>

              <div className="border-t border-dashed border-[#eee2d5] pt-4 dark:border-[#51443a]">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-bold text-[#29231f] dark:text-[#fffaf3]">
                    Estimated subtotal
                  </span>

                  <span className="text-2xl font-extrabold text-[#c92f24] dark:text-[#ffad65]">
                    ৳{selected ? subtotal : 0}
                  </span>
                </div>

                <p className="mt-2 text-xs text-[#786f67] dark:text-[#c7b8a9]">
                  Delivery fee will be added during checkout.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleContinue}
              disabled={!selected}
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-[#c92f24] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#a9231b] disabled:cursor-not-allowed disabled:bg-gray-400"
            >
              Continue to Checkout
              <ArrowLeft className="rotate-180" size={18} />
            </button>

            <p className="mt-4 text-center text-xs text-[#786f67] dark:text-[#c7b8a9]">
              You can review your delivery information on the next page.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}

export default function OrderSummaryPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[70vh] items-center justify-center bg-[#fffaf3] dark:bg-[#211b18]">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#f3c5a5] border-t-[#c92f24]" />
        </div>
      }
    >
      <OrderSummaryContent />
    </Suspense>
  );
}
