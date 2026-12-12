"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import Image from "next/image";

export default function HeroSection() {
  return (
    <section className="overflow-hidden bg-[#fffaf3] transition-colors dark:bg-[#211b18]">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:py-20 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-24">
        {/* Hero Content */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="relative z-10"
        >
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#f4d7bd] bg-[#fff1df] px-4 py-2 text-sm font-semibold text-[#c92f24] dark:border-[#70452c] dark:bg-[#382820] dark:text-[#f49a36]">
            <Sparkles size={16} />
            Freshly Made, Just for You
          </div>

          <h1 className="max-w-xl text-5xl font-extrabold leading-[1.12] tracking-tight text-[#29231f] sm:text-6xl lg:text-[68px] dark:text-[#fffaf3]">
            Happiness Is
            <span className="block text-[#c92f24] dark:text-[#f49a36]">
              Just a Slice
            </span>
            Away!
          </h1>

          <p className="mt-6 max-w-lg text-base leading-8 text-[#786f67] sm:text-lg dark:text-[#c5b8ac]">
            Discover mouthwatering pizzas from your favorite local restaurants.
            Explore delicious flavors and get your next favorite pizza delivered
            right to your door.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              href="/menu"
              className="group inline-flex items-center gap-3 rounded-full bg-[#c92f24] px-7 py-4 text-sm font-bold text-white shadow-lg shadow-[#c92f24]/20 transition hover:-translate-y-1 hover:bg-[#a9231b]"
            >
              Explore Menu
              <ArrowRight
                size={18}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>

            <Link
              href="/register"
              className="rounded-full border border-[#e8d9ca] px-7 py-4 text-sm font-bold text-[#29231f] transition hover:border-[#c92f24] hover:text-[#c92f24] dark:border-[#51443a] dark:text-[#fffaf3] dark:hover:border-[#f49a36] dark:hover:text-[#f49a36]"
            >
              Join PizzaHub
            </Link>
          </div>

          {/* Small Highlights */}
          <div className="mt-12 flex flex-wrap gap-8 border-t border-[#eee2d5] pt-7 dark:border-[#51443a]">
            <div>
              <p className="text-2xl font-extrabold text-[#29231f] dark:text-[#fffaf3]">
                Fresh
              </p>
              <p className="mt-1 text-xs font-medium text-[#786f67] dark:text-[#a99b8e]">
                Quality Ingredients
              </p>
            </div>

            <div>
              <p className="text-2xl font-extrabold text-[#29231f] dark:text-[#fffaf3]">
                Local
              </p>
              <p className="mt-1 text-xs font-medium text-[#786f67] dark:text-[#a99b8e]">
                Restaurant Partners
              </p>
            </div>

            <div>
              <p className="text-2xl font-extrabold text-[#29231f] dark:text-[#fffaf3]">
                Easy
              </p>
              <p className="mt-1 text-xs font-medium text-[#786f67] dark:text-[#a99b8e]">
                Online Ordering
              </p>
            </div>
          </div>
        </motion.div>

        {/* Hero Image */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative mx-auto w-full max-w-145 lg:ml-auto"
        >
          <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-[#f49a36]/15 blur-2xl" />
          <div className="absolute -bottom-8 -left-8 h-40 w-40 rounded-full bg-[#c92f24]/10 blur-2xl" />

          <div className="relative aspect-5/4 overflow-hidden rounded-4xl shadow-2xl shadow-[#70452c]/15">
            <Image
              src="https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1400&q=90"
              alt="Freshly baked pizza"
              width={1400}
              height={1120}
              className="h-full w-full object-cover"
            />
          </div>

          {/* Floating Labels */}
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -right-3 top-6 rounded-2xl bg-white px-4 py-3 shadow-xl sm:-right-6 sm:top-10 dark:bg-[#382820]"
          >
            <p className="text-sm font-extrabold text-[#c92f24] dark:text-[#f49a36]">
              🍕 Made for Pizza Lovers
            </p>
          </motion.div>

          <div className="absolute -bottom-4 left-5 rounded-2xl bg-white px-5 py-3 shadow-xl dark:bg-[#382820]">
            <p className="text-xs font-semibold text-[#786f67] dark:text-[#c5b8ac]">
              Made with love
            </p>
            <p className="mt-1 text-lg font-extrabold text-[#29231f] dark:text-[#fffaf3]">
              Every single slice!
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
