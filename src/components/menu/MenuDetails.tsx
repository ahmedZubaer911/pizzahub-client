"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  MapPin,
  Minus,
  Pizza,
  Plus,
  ShoppingCart,
} from "lucide-react";
import { useRouter } from "next/navigation";
import type { MenuItem } from "./MenuCard";
import { authClient } from "@/lib/auth-client";
import { useCart } from "@/context/CartContext";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface MenuDetailsProps {
  id: string;
}

export default function MenuDetails({ id }: MenuDetailsProps) {
  const [item, setItem] = useState<MenuItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const { data: session, isPending } = authClient.useSession();
  const { addToCart } = useCart();
  const router = useRouter();

  const user = session?.user as
    | {
        id: string;
        role?: string;
      }
    | undefined;

  const role = user?.role;

  useEffect(() => {
    let active = true;

    const fetchMenuItem = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/api/menu/${id}`);
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load menu item.");
        }

        if (active) {
          setItem(result.data);
          setQuantity(1);
          setActiveImageIndex(0);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Something went wrong.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    if (id) {
      void fetchMenuItem();
    }

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!isPending && !session) {
      router.replace("/login");
    }
  }, [isPending, session, router]);

  const isOwnItem = role === "vendor" && user?.id === item?.vendorId;

  const canOrder = role === "customer" && !isOwnItem;

  const handleCheckout = () => {
    if (!item || !canOrder) return;

    for (let i = 0; i < quantity; i++) {
      addToCart(item);
    }

    router.push("/checkout");
  };

  if (isPending || (!session && !isPending) || loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#fffaf3] dark:bg-[#211b18]">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#f3c5a5] border-t-[#c92f24]" />
      </div>
    );
  }

  if (error || !item) {
    return (
      <section className="flex min-h-[70vh] flex-col items-center justify-center bg-[#fffaf3] px-4 text-center dark:bg-[#211b18]">
        <Pizza size={48} className="text-[#c92f24] dark:text-[#ffad65]" />
        <h1 className="mt-5 text-2xl font-bold text-[#29231f] dark:text-[#fffaf3]">
          Menu Item Not Found
        </h1>
        <p className="mt-2 text-sm text-[#786f67] dark:text-[#c7b8a9]">
          {error || "This menu item may no longer be available."}
        </p>
        <Link
          href="/menu"
          className="mt-6 rounded-xl bg-[#c92f24] px-5 py-3 text-sm font-semibold text-white hover:bg-[#a9231b]"
        >
          Back to Menu
        </Link>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-[#fffaf3] px-4 py-12 dark:bg-[#211b18] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/menu"
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-[#786f67] transition hover:text-[#c92f24] dark:text-[#c7b8a9] dark:hover:text-[#ffad65]"
        >
          <ArrowLeft size={17} />
          Back to Menu
        </Link>

        <div className="grid overflow-hidden rounded-3xl border border-[#eee2d5] bg-white dark:border-[#51443a] dark:bg-[#382820] md:grid-cols-2">
          {/* Pizza Image Gallery */}
          <div className="bg-[#fff1df] p-4 dark:bg-[#49372c] sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row">
              {/* Main Image */}
              <div className="relative aspect-square min-w-0 flex-1 overflow-hidden rounded-2xl bg-white dark:bg-[#382820]">
                {item.images?.length > 0 ? (
                  <Image
                    key={item.images[activeImageIndex]}
                    src={item.images[activeImageIndex]}
                    alt={`${item.itemName} - Image ${activeImageIndex + 1}`}
                    fill
                    priority
                    sizes="(max-width: 640px) 100vw, 45vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <Pizza size={64} className="text-[#c92f24]" />
                  </div>
                )}
              </div>

              {/* Vertical Thumbnails on Desktop */}
              {item.images?.length > 1 && (
                <div className="flex gap-3 overflow-x-auto sm:w-20 sm:flex-col sm:overflow-x-visible md:w-24">
                  {item.images.map((image, index) => (
                    <button
                      key={`${image}-${index}`}
                      type="button"
                      onClick={() => setActiveImageIndex(index)}
                      aria-label={`View image ${index + 1}`}
                      aria-pressed={activeImageIndex === index}
                      className={`relative aspect-square w-20 shrink-0 overflow-hidden rounded-xl border-2 transition sm:w-full ${
                        activeImageIndex === index
                          ? "border-[#c92f24] ring-2 ring-[#c92f24]/20 dark:border-[#ffad65]"
                          : "border-transparent opacity-75 hover:opacity-100"
                      }`}
                    >
                      <Image
                        src={image}
                        alt={`${item.itemName} thumbnail ${index + 1}`}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {item.images?.length > 1 && (
              <p className="mt-3 text-center text-xs text-[#786f67] dark:text-[#c7b8a9]">
                {activeImageIndex + 1} of {item.images.length} images
              </p>
            )}
          </div>

          {/* Details */}
          <div className="flex flex-col justify-center p-6 sm:p-10">
            <span className="w-fit rounded-full bg-[#fff1df] px-4 py-2 text-xs font-bold text-[#c92f24] dark:bg-[#49372c] dark:text-[#ffad65]">
              {item.category}
            </span>

            <h1 className="mt-5 text-3xl font-extrabold text-[#29231f] dark:text-[#fffaf3] sm:text-4xl">
              {item.itemName}
            </h1>

            <p className="mt-5 text-base leading-7 text-[#786f67] dark:text-[#c7b8a9]">
              {item.description}
            </p>

            <div className="mt-8 flex items-center gap-2 text-sm text-[#786f67] dark:text-[#c7b8a9]">
              <MapPin
                size={18}
                className="text-[#c92f24] dark:text-[#ffad65]"
              />
              {item.location}
            </div>

            <div className="my-8 border-t border-[#eee2d5] dark:border-[#51443a]" />

            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm text-[#786f67] dark:text-[#c7b8a9]">
                  Price
                </p>
                <p className="mt-1 text-3xl font-extrabold text-[#c92f24] dark:text-[#ffad65]">
                  ৳{item.price}
                </p>
              </div>

              {canOrder && (
                <div className="flex items-center gap-3 rounded-xl border border-[#eee2d5] p-2 dark:border-[#51443a]">
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((previous) => Math.max(1, previous - 1))
                    }
                    disabled={quantity <= 1}
                    className="rounded-lg p-1.5 text-[#c92f24] transition hover:bg-[#fff1df] disabled:opacity-40 dark:hover:bg-[#49372c]"
                    aria-label="Decrease quantity"
                  >
                    <Minus size={17} />
                  </button>

                  <span className="min-w-5 text-center font-bold text-[#29231f] dark:text-[#fffaf3]">
                    {quantity}
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((previous) => Math.min(20, previous + 1))
                    }
                    disabled={quantity >= 20}
                    className="rounded-lg p-1.5 text-[#c92f24] transition hover:bg-[#fff1df] disabled:opacity-40 dark:hover:bg-[#49372c]"
                    aria-label="Increase quantity"
                  >
                    <Plus size={17} />
                  </button>
                </div>
              )}
            </div>

            <div className="mt-8">
              {isPending ? (
                <div className="h-12 w-full animate-pulse rounded-xl bg-[#eee2d5] dark:bg-[#51443a]" />
              ) : !user ? (
                <Link
                  href="/login"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#c92f24] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#a9231b]"
                >
                  <ShoppingCart size={18} />
                  Sign In to Order
                </Link>
              ) : canOrder ? (
                <button
                  type="button"
                  onClick={handleCheckout}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#c92f24] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#a9231b]"
                >
                  <ShoppingCart size={18} />
                  Proceed to Checkout · ৳{item.price * quantity}
                </button>
              ) : (
                <div className="rounded-xl bg-[#fff1df] px-5 py-4 text-center text-sm font-semibold text-[#a9231b] dark:bg-[#49372c] dark:text-[#ffad65]">
                  {isOwnItem
                    ? "You cannot order from your own restaurant."
                    : role === "vendor"
                      ? "Vendors cannot place customer orders."
                      : role === "admin"
                        ? "Ordering is available for customer accounts only."
                        : "Ordering is unavailable for this account."}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
