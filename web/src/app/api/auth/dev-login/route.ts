export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { createSessionForUser } from "@/lib/auth/session";

export async function POST(req: Request) {
  const form = await req.formData();
  const handle = String(form.get("handle") || "demo").trim();
  const displayName = String(form.get("displayName") || handle).trim();

  const user = await prisma.user.upsert({
    where: { secondmeUserId: `dev-${handle}` },
    update: { displayName },
    create: { secondmeUserId: `dev-${handle}`, displayName },
  });

  await createSessionForUser(user.id);

  return NextResponse.redirect(new URL("/topics", new URL(process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000")));
}
