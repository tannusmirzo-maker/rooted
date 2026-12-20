import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { buildCsv } from "@/lib/csv";
import { formatDateInput } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function GET() {
  const { error } = await requireApiAdmin();
  if (error) return error;

  const apps = await prisma.volunteerApplication.findMany({
    orderBy: { createdAt: "desc" },
  });

  const csv = buildCsv(
    [
      "ID",
      "Submitted Date",
      "Status",
      "Full Name",
      "Phone",
      "Email",
      "Age Group",
      "District",
      "Availability",
      "Motivation",
      "Experience",
      "Consent",
      "Admin Notes",
    ],
    apps.map((a) => [
      a.id,
      formatDateInput(a.createdAt),
      a.status,
      a.fullName,
      a.phone,
      a.email,
      a.ageGroup,
      a.district,
      a.availability,
      a.motivation,
      a.experience ?? "",
      a.consent ? "Yes" : "No",
      a.adminNotes ?? "",
    ])
  );

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="rooted-volunteers.csv"',
      "X-Content-Type-Options": "nosniff",
    },
  });
}
