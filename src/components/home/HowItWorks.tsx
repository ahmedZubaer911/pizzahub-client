"use client";

import { motion } from "framer-motion";
import { Search, ShoppingBag, Pizza } from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Explore Menu",
    description:
      "Browse delicious pizzas, explore different categories, and discover your next favorite.",
    icon: Search,
  },
  {
    number: "02",
    title: "Place Your Order",
    description:
      "Choose your favorite pizza, select a delivery date, and provide your delivery address.",
    icon: ShoppingBag,
  },
  {
    number: "03",
    title: "Enjoy Your Pizza",
    description:
      "Keep track of your order status and get ready to enjoy a delicious pizza experience.",
    icon: Pizza,
  },
];

export default function HowItWorks() {
  return (
    <section className="overflow-hidden bg-[#fffaf3] px-4 py-20 transition-colors dark:bg-[#211b18] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Section heading */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-16 max-w-2xl text-center"
        >
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-[#c92f24] dark:text-[#f49a36]">
            Simple and convenient
          </p>

          <h2 className="text-3xl font-bold tracking-tight text-[#29231f] dark:text-[#fffaf3] sm:text-4xl">
            How{" "}
            <span className="text-[#c92f24] dark:text-[#f49a36]">PizzaHub</span>{" "}
            Works
          </h2>

          <p className="mt-4 text-base leading-7 text-[#786f67] dark:text-[#c2b5a9]">
            Your favorite pizza is just a few simple steps away. Here&apos;s how
            easy it is to order with PizzaHub.
          </p>
        </motion.div>

        {/* Steps */}
        <div className="relative grid gap-10 md:grid-cols-3 md:gap-8">
          {/* Connecting line on desktop */}
          <div className="absolute left-[16.67%] right-[16.67%] top-10 hidden border-t-2 border-dashed border-[#e8cfc0] dark:border-[#655044] md:block" />

          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.15,
                }}
                className="relative flex flex-col items-center text-center"
              >
                {/* Icon */}
                <div className="relative z-10 flex h-20 w-20 items-center justify-center rounded-2xl border border-[#f0d8c8] bg-white text-[#c92f24] shadow-sm transition-transform duration-300 hover:-translate-y-1 dark:border-[#655044] dark:bg-[#302720] dark:text-[#f49a36]">
                  <Icon size={31} strokeWidth={1.7} />
                </div>

                {/* Step number */}
                <span className="mt-5 text-xs font-bold tracking-[0.2em] text-[#c92f24] dark:text-[#f49a36]">
                  STEP {step.number}
                </span>

                <h3 className="mt-3 text-xl font-bold text-[#29231f] dark:text-[#fffaf3]">
                  {step.title}
                </h3>

                <p className="mt-3 max-w-sm text-sm leading-7 text-[#786f67] dark:text-[#c2b5a9]">
                  {step.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
