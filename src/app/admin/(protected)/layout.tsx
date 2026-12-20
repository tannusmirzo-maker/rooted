import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth";
import { AdminShell } from "@/components/AdminShell";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  return (
    <AdminShell
      admin={{
        adminCode: admin.adminCode,
        fullName: admin.fullName,
        role: admin.role,
      }}
    >
      {children}
    </AdminShell>
  );
}
