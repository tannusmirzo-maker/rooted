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
      <div className="paper-card max-w-xl p-8 space-y-3">
        <div className="flex items-center gap-2 text-terracotta">
          <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          <h1 className="text-2xl font-bold text-forest">Coordinator access only</h1>
        </div>
        <p className="text-sm text-muted leading-relaxed">
          Only the project <strong>Coordinator</strong> can add or deactivate team admin accounts.
          Your current role can still register trees, add updates, view analysis, and review volunteers.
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
