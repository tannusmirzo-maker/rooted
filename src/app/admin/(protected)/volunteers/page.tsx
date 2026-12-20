import { prisma } from "@/lib/prisma";
import { VolunteersClient } from "@/components/VolunteersClient";
import type { VolunteerStatus } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function AdminVolunteersPage() {
  const apps = await prisma.volunteerApplication.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <VolunteersClient
      initialApps={apps.map((a) => ({
        id: a.id,
        fullName: a.fullName,
        phone: a.phone,
        email: a.email,
        ageGroup: a.ageGroup,
        district: a.district,
        availability: a.availability,
        motivation: a.motivation,
        experience: a.experience,
        status: a.status as VolunteerStatus,
        adminNotes: a.adminNotes,
        createdAt: a.createdAt.toISOString(),
      }))}
    />
  );
}
