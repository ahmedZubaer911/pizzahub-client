"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin, Pizza } from "lucide-react";
import type { MenuItem } from "@/components/menu/MenuCard";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function FeaturedMenu() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      const fetchFeaturedItems = async () => {
        try {
          setLoading(true);
          setError("");

          const response = await fetch(`${API_URL}/api/menu`);
          const result = await response.json();

          if (!response.ok) {
            throw new Error(result.message || "Failed to load featured items.");
          }

          setItems((result.data || []).slice(0, 6));
        } catch (err) {
          setError(
            err instanceof Error ? err.message : "Something went wrong.",
          );
        } finally {
          setLoading(false);
        }
      };

      void fetchFeaturedItems();
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  return (
    <section className="bg-white py-20 transition-colors dark:bg-[#211b18]">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <span className="mb-3 inline-block text-sm font-bold uppercase tracking-widest text-[#c92f24] dark:text-[#f49a36]">
              Our Popular Picks
            </span>

            <h2 className="text-3xl font-extrabold tracking-tight text-[#29231f] sm:text-4xl dark:text-[#fffaf3]">
              Explore Our Favorites
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-7 text-[#786f67] sm:text-base dark:text-[#c5b8ac]">
              From timeless classics to delicious specialties, discover pizzas
              made to satisfy every craving.
            </p>
          </div>

          <Link
            href="/menu"
            className="group inline-flex shrink-0 items-center gap-2 text-sm font-bold text-[#c92f24] transition hover:text-[#a9231b] dark:text-[#f49a36] dark:hover:text-[#ffc06d]"
          >
            Browse Full Menu
            <ArrowRight
              size={18}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="h-80 animate-pulse rounded-2xl bg-[#f2e6d9] dark:bg-[#382820]"
              />
            ))}
          </div>
        ) : error ? (
          <p className="rounded-xl bg-red-50 p-6 text-center text-sm text-red-600 dark:bg-red-950/30 dark:text-red-400">
            {error}
          </p>
        ) : items.length === 0 ? (
          <div className="py-16 text-center">
            <Pizza
              size={42}
              className="mx-auto text-[#c92f24] dark:text-[#f49a36]"
            />
            <p className="mt-4 font-semibold text-[#29231f] dark:text-[#fffaf3]">
              No featured items available yet.
            </p>
          </div>
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <article
                key={item._id}
                className="group overflow-hidden rounded-2xl border border-[#eee2d5] bg-[#fffaf3] transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#70452c]/10 dark:border-[#51443a] dark:bg-[#2c231e]"
              >
                <div className="relative aspect-16/11 overflow-hidden bg-[#fff1df] dark:bg-[#49372c]">
                  {item.images?.[0] ? (
                    <Image
                      src={item.images[0]}
                      alt={item.itemName}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <Pizza size={42} className="text-[#c92f24]" />
                    </div>
                  )}

                  <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-[#c92f24]">
                    {item.category}
                  </span>
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-lg font-extrabold text-[#29231f] dark:text-[#fffaf3]">
                      {item.itemName}
                    </h3>

                    <p className="shrink-0 text-lg font-extrabold text-[#c92f24] dark:text-[#f49a36]">
                      ৳{item.price}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center gap-2 text-sm text-[#786f67] dark:text-[#b8aa9e]">
                    <MapPin
                      size={16}
                      className="shrink-0 text-[#c92f24] dark:text-[#f49a36]"
                    />
                    {item.location}
                  </div>

                  <Link
                    href={`/menu/${item._id}`}
                    className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#e8d9ca] py-3 text-sm font-bold text-[#29231f] transition hover:border-[#c92f24] hover:bg-[#fff1df] hover:text-[#c92f24] dark:border-[#51443a] dark:text-[#fffaf3] dark:hover:border-[#f49a36] dark:hover:bg-[#382820] dark:hover:text-[#f49a36]"
                  >
                    View Details
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
