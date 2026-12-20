import fs from "node:fs/promises";
import { NextRequest, NextResponse } from "next/server";
import { resolveSafeUploadPath } from "@/lib/uploads";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;
  const resolved = resolveSafeUploadPath(filename);

  if (!resolved) {
    return NextResponse.json({ error: "Invalid filename." }, { status: 400 });
  }

  try {
    const data = await fs.readFile(resolved.fullPath);
    return new NextResponse(data, {
      status: 200,
      headers: {
        "Content-Type": resolved.contentType,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return NextResponse.json({ error: "Photo not found." }, { status: 404 });
  }
}
