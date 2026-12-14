"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const roleRoutes: Record<string, string> = {
  customer: "/dashboard/customer",
  vendor: "/dashboard/vendor",
  admin: "/dashboard/admin",
};

export default function DashboardPage() {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();

  const role = (session?.user as { role?: string } | undefined)?.role;

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace("/login");
      return;
    }

    const destination = role ? roleRoutes[role] : undefined;
    router.replace(destination || "/");
  }, [isPending, session, role, router]);

  console.log("Dashboard session:", session);
  console.log("Detected role:", role);

  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-[#fffaf3] dark:bg-[#211b18]">
      <p className="text-sm font-medium text-[#786f67] dark:text-[#c7b8a9]">
        Redirecting to your dashboard...
      </p>
    </div>
  );
}
