import { prisma } from "@/lib/prisma";
import { ReportsClient, type AdminReport } from "@/components/ReportsClient";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage() {
  const reports = await prisma.treeReport.findMany({
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    include: { tree: { select: { treeCode: true, species: { select: { commonName: true } } } } },
  });

  const initialReports: AdminReport[] = reports.map((r) => ({
    id: r.id,
    treeCode: r.tree.treeCode,
    commonName: r.tree.species.commonName,
    issue: r.issue,
    note: r.note,
    contact: r.contact,
    status: r.status === "resolved" ? "resolved" : "open",
    createdAt: r.createdAt.toISOString(),
  }));

  return <ReportsClient initialReports={initialReports} />;
}
