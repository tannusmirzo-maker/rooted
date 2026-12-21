import { ShieldAlert } from "lucide-motion";
import { getCurrentAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TeamClient } from "@/components/TeamClient";
import type { AdminRole } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function AdminTeamPage() {
  const currentAdmin = await getCurrentAdmin();
  if (!currentAdmin || currentAdmin.role !== "coordinator") {
    return (
      <div className="panel max-w-xl p-8 space-y-3">
        <div className="flex items-center gap-2 text-alert">
          <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          <h1 className="heading">Coordinator access only</h1>
        </div>
        <p className="text-sm text-muted leading-relaxed">
          Ask your coordinator if you need to add or deactivate an account.
        </p>
      </div>
    );
  }

  const admins = await prisma.admin.findMany({
    orderBy: { adminCode: "asc" },
    include: {
      _count: { select: { updates: true, createdTrees: true } },
    },
  });

  return (
    <TeamClient
      currentAdminId={currentAdmin.id}
      initialAdmins={admins.map((a) => ({
        id: a.id,
        adminCode: a.adminCode,
        fullName: a.fullName,
        email: a.email,
        role: a.role as AdminRole,
        isActive: a.isActive,
        updateCount: a._count.updates,
        createdTreeCount: a._count.createdTrees,
      }))}
    />
  );
}
