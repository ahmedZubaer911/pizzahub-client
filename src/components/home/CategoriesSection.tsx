import Link from "next/link";
import {
  Coffee,
  Drumstick,
  Leaf,
  Pizza,
  Sandwich,
  ChefHat,
  ArrowUpRight,
  ArrowRight,
} from "lucide-react";

const categories = [
  {
    name: "Classic",
    description: "Timeless pizza favorites",
    icon: Pizza,
    color:
      "bg-orange-100 text-orange-600 dark:bg-orange-950 dark:text-orange-400",
  },
  {
    name: "Vegetarian",
    description: "Fresh and full of flavor",
    icon: Leaf,
    color: "bg-green-100 text-green-600 dark:bg-green-950 dark:text-green-400",
  },
  {
    name: "Meat Lovers",
    description: "A feast for meat lovers",
    icon: Drumstick,
    color: "bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400",
  },
  {
    name: "Specialty / Gourmet",
    description: "Something extraordinary",
    icon: ChefHat,
    color:
      "bg-purple-100 text-purple-600 dark:bg-purple-950 dark:text-purple-400",
  },
  {
    name: "Sides / Appetizers",
    description: "Perfect bites on the side",
    icon: Sandwich,
    color:
      "bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-400",
  },
  {
    name: "Beverages / Desserts",
    description: "The perfect finishing touch",
    icon: Coffee,
    color: "bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400",
  },
];

export default function CategoriesSection() {
  return (
    <section className="bg-[#fffaf3] px-4 py-20 transition-colors dark:bg-[#211b18] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-[#c92f24] dark:text-[#f49a36]">
              Explore our menu
            </p>

            <h2 className="text-3xl font-bold tracking-tight text-[#29231f] dark:text-[#fffaf3] sm:text-4xl">
              Find Your Perfect{" "}
              <span className="text-[#c92f24] dark:text-[#f49a36]">Slice</span>
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-7 text-[#786f67] dark:text-[#c2b5a9] sm:text-base">
              From timeless classics to exciting new flavors, there&apos;s something
              delicious waiting for everyone.
            </p>
          </div>

          <Link
            href="/menu"
            className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-[#c92f24] transition hover:gap-3 dark:text-[#f49a36]"
          >
            Browse all menu
            <ArrowRight size={17} />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const Icon = category.icon;

            return (
              <Link
                key={category.name}
                href={`/menu?category=${encodeURIComponent(category.name)}`}
                className="group flex items-center gap-5 rounded-2xl border border-[#eee2d5] bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-[#e7b7a4] hover:shadow-lg dark:border-[#51443a] dark:bg-[#302720] dark:hover:border-[#a65b40]"
              >
                <div
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl ${category.color}`}
                >
                  <Icon size={27} strokeWidth={1.8} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-[#29231f] transition group-hover:text-[#c92f24] dark:text-[#fffaf3] dark:group-hover:text-[#f49a36]">
                    {category.name}
                  </h3>

                  <p className="mt-1 text-sm text-[#786f67] dark:text-[#c2b5a9]">
                    {category.description}
                  </p>
                </div>

                <ArrowUpRight
                  size={19}
                  className="shrink-0 text-[#b9aa9c] transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#c92f24] dark:group-hover:text-[#f49a36]"
                />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
