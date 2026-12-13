import { Clock3, CheckCircle2, ShoppingBag, XCircle } from "lucide-react";

const stats = [
  {
    label: "Total Orders",
    value: "0",
    description: "All time orders",
    icon: ShoppingBag,
    color: "bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400",
  },
  {
    label: "Pending Orders",
    value: "0",
    description: "Waiting for confirmation",
    icon: Clock3,
    color:
      "bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400",
  },
  {
    label: "Completed Orders",
    value: "0",
    description: "Successfully accepted",
    icon: CheckCircle2,
    color:
      "bg-green-50 text-green-600 dark:bg-green-950/40 dark:text-green-400",
  },
  {
    label: "Cancelled Orders",
    value: "0",
    description: "Cancelled orders",
    icon: XCircle,
    color: "bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400",
  },
];

export default function DashboardStats() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.label}
            className="rounded-2xl border border-[#eee2d5] bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg dark:border-[#51443a] dark:bg-[#30241e]"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[#786f67] dark:text-[#c7b8a9]">
                  {stat.label}
                </p>
                <h3 className="mt-2 text-3xl font-extrabold text-[#29231f] dark:text-[#fffaf3]">
                  {stat.value}
                </h3>
              </div>

              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}
              >
                <Icon size={23} />
              </div>
            </div>

            <p className="mt-4 text-xs text-[#786f67] dark:text-[#c7b8a9]">
              {stat.description}
            </p>
          </div>
        );
      })}
    </div>
  );
}
