import Link from "next/link";
import Image from "next/image";
import { ArrowRight, MapPin } from "lucide-react";

const featuredItems = [
  {
    id: 1,
    name: "Classic Margherita",
    category: "Classic",
    price: 450,
    location: "Dhanmondi, Dhaka",
    image:
      "https://images.unsplash.com/photo-1579751626657-72bc17010498?w=800&q=85",
  },
  {
    id: 2,
    name: "Pepperoni Feast",
    category: "Meat Lovers",
    price: 650,
    location: "Gulshan, Dhaka",
    image:
      "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=800&q=85",
  },
  {
    id: 3,
    name: "Veggie Supreme",
    category: "Vegetarian",
    price: 520,
    location: "Banani, Dhaka",
    image:
      "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=800&q=85",
  },
  {
    id: 4,
    name: "BBQ Chicken",
    category: "Specialty",
    price: 700,
    location: "Uttara, Dhaka",
    image:
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&q=85",
  },
  {
    id: 5,
    name: "Four Cheese Pizza",
    category: "Specialty",
    price: 750,
    location: "Mirpur, Dhaka",
    image:
      "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=800&q=85",
  },
  {
    id: 6,
    name: "Chicken Supreme",
    category: "Meat Lovers",
    price: 680,
    location: "Mohammadpur, Dhaka",
    image:
      "https://images.unsplash.com/photo-1594007654729-407eedc4be65?w=800&q=85",
  },
];

export default function FeaturedMenu() {
  return (
    <section className="bg-white py-20 transition-colors dark:bg-[#211b18]">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        {/* Section Heading */}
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

        {/* Featured Items */}
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {featuredItems.map((item) => (
            <article
              key={item.id}
              className="group overflow-hidden rounded-2xl border border-[#eee2d5] bg-[#fffaf3] transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#70452c]/10 dark:border-[#51443a] dark:bg-[#2c231e]"
            >
              {/* Image */}
              <div className="relative aspect-16/11 overflow-hidden">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition duration-500 group-hover:scale-105"
                />

                <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-[#c92f24]">
                  {item.category}
                </span>
              </div>

              {/* Details */}
              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-lg font-extrabold text-[#29231f] dark:text-[#fffaf3]">
                    {item.name}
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
                  href={`/menu/${item.id}`}
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#e8d9ca] py-3 text-sm font-bold text-[#29231f] transition hover:border-[#c92f24] hover:bg-[#fff1df] hover:text-[#c92f24] dark:border-[#51443a] dark:text-[#fffaf3] dark:hover:border-[#f49a36] dark:hover:bg-[#382820] dark:hover:text-[#f49a36]"
                >
                  View Details
                  <ArrowRight size={16} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
