"use client";

import Image from "next/image";
import Link from "next/link";
import { MapPin, ArrowUpRight, ShoppingCart, LockKeyhole } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export interface MenuItem {
  _id: string;
  itemName: string;
  category: string;
  description: string;
  price: number;
  location: string;
  images: string[];
  vendorId: string;
}

interface MenuCardProps {
  item: MenuItem;
  onAddToCart: (item: MenuItem) => void;
}

export default function MenuCard({ item, onAddToCart }: MenuCardProps) {
  const { data: session, isPending } = authClient.useSession();

  const role = (session?.user as { role?: string } | undefined)?.role;
  const canAddToCart = !session || role === "customer";

  return (
    <article className="group overflow-hidden rounded-2xl border border-[#eee2d5] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-[#51443a] dark:bg-[#382820]">
      <div className="relative aspect-4/3 overflow-hidden bg-[#fff1df] dark:bg-[#49372c]">
        {item.images?.[0] ? (
          <Image
            src={item.images[0]}
            alt={item.itemName}
            fill
            priority
            loading="eager"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-[#786f67] dark:text-[#c7b8a9]">
            No image available
          </div>
        )}
      </div>

      <div className="p-5">
        <span className="rounded-full bg-[#fff1df] px-3 py-1 text-xs font-semibold text-[#c92f24] dark:bg-[#49372c] dark:text-[#ffad65]">
          {item.category}
        </span>

        <h2 className="mt-3 text-lg font-bold text-[#29231f] dark:text-[#fffaf3]">
          {item.itemName}
        </h2>

        <p className="mt-2 line-clamp-2 min-h-10 text-sm text-[#786f67] dark:text-[#c7b8a9]">
          {item.description}
        </p>

        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="flex items-center gap-1 text-sm text-[#786f67] dark:text-[#c7b8a9]">
            <MapPin size={15} />
            {item.location}
          </span>

          <span className="text-lg font-bold text-[#c92f24] dark:text-[#ffad65]">
            ৳{item.price}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          {session ? (
            <Link
              href={`/menu/${item._id}`}
              className="flex items-center justify-center gap-2 rounded-xl border border-[#eee2d5] px-3 py-3 text-sm font-semibold text-[#29231f] transition hover:border-[#c92f24] hover:text-[#c92f24] dark:border-[#51443a] dark:text-[#fffaf3] dark:hover:border-[#ffad65] dark:hover:text-[#ffad65]"
            >
              Details
              <ArrowUpRight size={16} />
            </Link>
          ) : (
            <Link
              href="/login"
              className="flex items-center justify-center gap-2 rounded-xl border border-[#eee2d5] px-3 py-3 text-sm font-semibold text-[#29231f] transition hover:border-[#c92f24] hover:text-[#c92f24] dark:border-[#51443a] dark:text-[#fffaf3]"
            >
              <LockKeyhole size={16} />
              Sign in for Details
            </Link>
          )}

          {isPending ? (
            <button
              disabled
              className="flex cursor-wait items-center justify-center gap-2 rounded-xl bg-gray-300 px-3 py-3 text-sm font-semibold text-gray-600 dark:bg-[#51443a] dark:text-[#c7b8a9]"
            >
              Loading...
            </button>
          ) : canAddToCart ? (
            <button
              type="button"
              onClick={() => onAddToCart(item)}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#c92f24] px-3 py-3 text-sm font-semibold text-white transition hover:bg-[#a9231b]"
            >
              <ShoppingCart size={16} />
              Add to Cart
            </button>
          ) : (
            <button
              type="button"
              disabled
              title="Only customer accounts can place orders."
              className="flex cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-gray-200 px-3 py-3 text-sm font-semibold text-gray-500 dark:bg-[#51443a] dark:text-[#b8aa9e]"
            >
              <LockKeyhole size={16} />
              Customers Only
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
