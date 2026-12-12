import { Suspense } from "react";
import MenuDetails from "@/components/menu/MenuDetails";

interface MenuDetailsPageProps {
  params: Promise<{
    id: string;
  }>;
}

async function MenuDetailsContent({ params }: MenuDetailsPageProps) {
  const { id } = await params;

  return <MenuDetails id={id} />;
}

export default function MenuDetailsPage({ params }: MenuDetailsPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[70vh] items-center justify-center bg-[#fffaf3] dark:bg-[#211b18]">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#f3c5a5] border-t-[#c92f24]" />
        </div>
      }
    >
      <MenuDetailsContent params={params} />
    </Suspense>
  );
}
