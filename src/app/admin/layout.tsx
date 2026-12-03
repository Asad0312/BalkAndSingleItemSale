import { AdminNav } from "@/components/admin/admin-nav";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Admin" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const pendingWholesale = await prisma.user.count({ where: { wholesaleStatus: "PENDING" } });

  return (
    <div className="min-h-screen bg-[#f4f1e9]">
      <AdminNav userName={user.name} pendingWholesale={pendingWholesale} />
      <div className="lg:ps-60">
        <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</div>
      </div>
    </div>
  );
}
