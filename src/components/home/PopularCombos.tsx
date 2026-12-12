import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Check, Sparkles } from "lucide-react";

const combos = [
  {
    name: "Solo Combo",
    tagline: "A little treat just for you",
    description: "Perfect for enjoying your favorite pizza on your own.",
    image:
      "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=1000&q=85",
    items: ["1 Personal Pizza", "1 Soft Drink"],
    badge: "Just for you",
  },
  {
    name: "Duo Combo",
    tagline: "Good food, better together",
    description: "Share a delicious pizza experience with someone special.",
    image:
      "https://images.unsplash.com/photo-1594007654729-407eedc4be65?w=1000&q=85",
    items: ["2 Medium Pizzas", "2 Soft Drinks"],
    badge: "Most popular",
    popular: true,
  },
  {
    name: "Family Feast",
    tagline: "More pizza, more happiness",
    description: "A satisfying spread made for family time and gatherings.",
    image:
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1000&q=85",
    items: ["2 Large Pizzas", "Garlic Bread", "4 Soft Drinks"],
    badge: "Made for sharing",
  },
];

export default function PopularCombos() {
  return (
    <section className="bg-white px-4 py-20 transition-colors dark:bg-[#211b18] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Section heading */}
        <div className="mb-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-[#c92f24] dark:text-[#f49a36]">
              More to love
            </p>

            <h2 className="text-3xl font-bold tracking-tight text-[#29231f] dark:text-[#fffaf3] sm:text-4xl">
              Popular{" "}
              <span className="text-[#c92f24] dark:text-[#f49a36]">Combos</span>
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-7 text-[#786f67] dark:text-[#c2b5a9] sm:text-base">
              Great pizza tastes even better together. Find a combo for every
              mood and every occasion.
            </p>
          </div>

          <Link
            href="/menu"
            className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-[#c92f24] transition hover:gap-3 dark:text-[#f49a36]"
          >
            Explore menu
            <ArrowUpRight size={17} />
          </Link>
        </div>

        {/* Combo cards */}
        <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {combos.map((combo) => (
            <article
              key={combo.name}
              className={`group overflow-hidden rounded-2xl border bg-[#fffaf3] transition duration-300 hover:-translate-y-1 hover:shadow-xl dark:bg-[#302720] ${
                combo.popular
                  ? "border-[#e8ad7c] dark:border-[#a65b40]"
                  : "border-[#eee2d5] dark:border-[#51443a]"
              }`}
            >
              {/* Image */}
              <div className="relative aspect-16/10 overflow-hidden">
                <Image
                  src={combo.image}
                  alt={combo.name}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition duration-500 group-hover:scale-105"
                />

                <div className="absolute left-4 top-4">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                      combo.popular
                        ? "bg-[#c92f24] text-white"
                        : "bg-white/95 text-[#29231f]"
                    }`}
                  >
                    {combo.popular && <Sparkles size={13} />}
                    {combo.badge}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#c92f24] dark:text-[#f49a36]">
                  {combo.tagline}
                </p>

                <h3 className="mt-2 text-2xl font-bold text-[#29231f] dark:text-[#fffaf3]">
                  {combo.name}
                </h3>

                <p className="mt-2 min-h-12 text-sm leading-6 text-[#786f67] dark:text-[#c2b5a9]">
                  {combo.description}
                </p>

                <div className="my-5 border-t border-[#eee2d5] dark:border-[#51443a]" />

                <p className="mb-3 text-sm font-semibold text-[#29231f] dark:text-[#fffaf3]">
                  What&apos;s included
                </p>

                <ul className="space-y-3">
                  {combo.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2.5 text-sm text-[#786f67] dark:text-[#c2b5a9]"
                    >
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#fce9df] text-[#c92f24] dark:bg-[#4b3027] dark:text-[#f49a36]">
                        <Check size={12} strokeWidth={2.5} />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>

                <div className="mt-6 flex items-center justify-between border-t border-[#eee2d5] pt-5 dark:border-[#51443a]">
                  <div>
                    <p className="text-xs text-[#786f67] dark:text-[#c2b5a9]">
                      Combo pricing
                    </p>
                    <p className="mt-1 font-semibold text-[#29231f] dark:text-[#fffaf3]">
                      Coming soon
                    </p>
                  </div>

                  <span className="rounded-full bg-[#fce9df] px-3 py-2 text-xs font-semibold text-[#c92f24] dark:bg-[#4b3027] dark:text-[#f49a36]">
                    Preview offer
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
