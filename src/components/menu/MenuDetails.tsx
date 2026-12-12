"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, MapPin, Pizza } from "lucide-react";
import type { MenuItem } from "./MenuCard";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface MenuDetailsProps {
  id: string;
}

export default function MenuDetails({ id }: MenuDetailsProps) {
  const [item, setItem] = useState<MenuItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMenuItem = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/api/menu/${id}`);
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to load menu item.");
        }

        setItem(result.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchMenuItem();
  }, [id]);

  if (loading) {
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
          {/* Pizza Image */}
          <div className="relative min-h-75 bg-[#fff1df] dark:bg-[#49372c] md:min-h-130">
            {item.images?.[0] ? (
              <Image
                src={item.images[0]}
                alt={item.itemName}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full min-h-75 items-center justify-center">
                <Pizza size={64} className="text-[#c92f24]" />
              </div>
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

              <Link
                href="/login"
                className="rounded-xl bg-[#c92f24] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#a9231b]"
              >
                Sign in to Order
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
