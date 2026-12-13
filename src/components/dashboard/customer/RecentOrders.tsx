import Link from "next/link";
import { ArrowRight, ClipboardList } from "lucide-react";

export default function RecentOrders() {
  return (
    <section className="rounded-2xl border border-[#eee2d5] bg-white p-6 dark:border-[#51443a] dark:bg-[#30241e]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#29231f] dark:text-[#fffaf3]">
            Recent Orders
          </h2>
          <p className="mt-1 text-sm text-[#786f67] dark:text-[#c7b8a9]">
            Keep track of your latest pizza orders.
          </p>
        </div>

        <Link
          href="/dashboard/customer/orders"
          className="flex items-center gap-2 text-sm font-semibold text-[#c92f24] transition hover:text-[#a9231b] dark:text-[#ffad65]"
        >
          View All <ArrowRight size={16} />
        </Link>
      </div>

      <div className="flex min-h-64 flex-col items-center justify-center py-8 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#fff1df] text-[#c92f24] dark:bg-[#49372c] dark:text-[#ffad65]">
          <ClipboardList size={30} />
        </div>

        <h3 className="mt-5 text-base font-bold text-[#29231f] dark:text-[#fffaf3]">
          No orders yet
        </h3>

        <p className="mt-2 max-w-sm text-sm leading-6 text-[#786f67] dark:text-[#c7b8a9]">
          Your recent orders will appear here. Explore our menu and find
          something delicious!
        </p>

        <Link
          href="/menu"
          className="mt-5 rounded-full bg-[#c92f24] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#a9231b]"
        >
          Explore Menu
        </Link>
      </div>
    </section>
  );
}
