"use client";

import { Suspense, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const roleRoutes: Record<string, string> = {
  customer: "/dashboard/customer",
  vendor: "/dashboard/vendor",
  admin: "/dashboard/admin",
};

function DashboardContent({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();
  const pathname = usePathname();

  const role = (session?.user as { role?: string } | undefined)?.role;

  const correctDashboard = role ? roleRoutes[role] : undefined;

  const isAllowed =
    !isPending &&
    !!session &&
    !!correctDashboard &&
    (pathname === correctDashboard ||
      pathname.startsWith(`${correctDashboard}/`));

  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.replace("/login");
      return;
    }

    if (!correctDashboard) {
      router.replace("/");
      return;
    }

    if (!isAllowed) {
      router.replace(correctDashboard);
    }
  }, [isPending, session, correctDashboard, isAllowed, router]);

  return (
    <>
      <div className={isAllowed ? "" : "hidden"}>{children}</div>

      {!isAllowed && (
        <div className="flex min-h-[60vh] items-center justify-center bg-[#fffaf3] dark:bg-[#211b18]">
          <p className="text-sm font-medium text-[#786f67] dark:text-[#c7b8a9]">
            Checking your access...
          </p>
        </div>
      )}
    </>
  );
}

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center bg-[#fffaf3] dark:bg-[#211b18]">
          <p className="text-sm font-medium text-[#786f67] dark:text-[#c7b8a9]">
            Loading dashboard...
          </p>
        </div>
      }
    >
      <DashboardContent>{children}</DashboardContent>
    </Suspense>
  );
}
