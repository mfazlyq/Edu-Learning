import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import AdminDashboardClient from "@/components/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  if (user.role !== "ADMIN") {
    redirect("/portal-saya");
  }

  const params = await searchParams;
  return <AdminDashboardClient initialTab={params.tab} />;
}
