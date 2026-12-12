import Image from "next/image";
import {
  Leaf,
  ShoppingBag,
  ShieldCheck,
  Truck,
  ArrowRight,
} from "lucide-react";

const features = [
  {
    title: "Fresh Ingredients",
    description:
      "Every pizza is prepared with quality ingredients for a delicious experience in every bite.",
    icon: Leaf,
  },
  {
    title: "Easy Ordering",
    description:
      "Explore menus, discover your favorites, and place your order without unnecessary hassle.",
    icon: ShoppingBag,
  },
  {
    title: "Trusted Vendors",
    description:
      "Discover menus from verified vendors and order with greater confidence.",
    icon: ShieldCheck,
  },
  {
    title: "Convenient Delivery",
    description:
      "Choose your delivery date and address for a convenient ordering experience.",
    icon: Truck,
  },
];

export default function WhyChooseUs() {
  return (
    <section className="bg-white px-4 py-20 transition-colors dark:bg-[#211b18] sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">
        {/* Left: Image and introduction */}
        <div>
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-[#c92f24] dark:text-[#f49a36]">
            The PizzaHub difference
          </p>

          <h2 className="max-w-lg text-3xl font-bold leading-tight tracking-tight text-[#29231f] dark:text-[#fffaf3] sm:text-4xl">
            More Than Just Pizza,{" "}
            <span className="text-[#c92f24] dark:text-[#f49a36]">
              It&apos;s an Experience.
            </span>
          </h2>

          <p className="mt-5 max-w-lg text-base leading-8 text-[#786f67] dark:text-[#c2b5a9]">
            Great pizza deserves a great experience. PizzaHub brings customers
            and trusted local vendors together, making it easier to discover
            delicious food and order with confidence.
          </p>

          <div className="relative mt-9 aspect-5/4 overflow-hidden rounded-2xl">
            <Image
              src="https://images.unsplash.com/photo-1579751626657-72bc17010498?w=1200&q=85"
              alt="Freshly prepared pizza with delicious toppings"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />

            <div className="absolute inset-0 bg-linear-to-t from-black/40 to-transparent" />

            <div className="absolute bottom-6 left-6">
              <p className="text-xl font-bold text-white">
                Made for pizza lovers.
              </p>
              <p className="mt-1 text-sm text-white/85">
                Discover. Order. Enjoy.
              </p>
            </div>
          </div>
        </div>

        {/* Right: Features */}
        <div className="grid gap-4 sm:grid-cols-2 pt-55">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="group rounded-2xl border border-[#eee2d5] bg-[#fffaf3] p-6 transition duration-300 hover:-translate-y-1 hover:border-[#e7b7a4] hover:shadow-lg dark:border-[#51443a] dark:bg-[#302720] dark:hover:border-[#a65b40]"
              >
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#fce9df] text-[#c92f24] transition-colors group-hover:bg-[#c92f24] group-hover:text-white dark:bg-[#4b3027] dark:text-[#f49a36] dark:group-hover:bg-[#f49a36] dark:group-hover:text-[#211b18]">
                  <Icon size={23} strokeWidth={1.8} />
                </div>

                <h3 className="text-lg font-semibold text-[#29231f] dark:text-[#fffaf3]">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-[#786f67] dark:text-[#c2b5a9]">
                  {feature.description}
                </p>

                <div className="mt-5 flex items-center justify-between">
                  <span className="text-xs font-semibold tracking-widest text-[#c5b5a6] dark:text-[#85766a]">
                    0{index + 1}
                  </span>

                  <ArrowRight
                    size={18}
                    className="text-[#c92f24] transition-transform group-hover:translate-x-1 dark:text-[#f49a36]"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
