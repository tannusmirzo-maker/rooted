import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { volunteerSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = volunteerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Please check your form answers.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const app = await prisma.volunteerApplication.create({
    data: {
      fullName: parsed.data.fullName,
      phone: parsed.data.phone,
      email: parsed.data.email,
      ageGroup: parsed.data.ageGroup,
      district: parsed.data.district,
      availability: parsed.data.availability,
      motivation: parsed.data.motivation,
      experience: parsed.data.experience || null,
      consent: true,
      status: "new",
    },
    select: { id: true, createdAt: true },
  });

  return NextResponse.json({ ok: true, id: app.id }, { status: 201 });
}
