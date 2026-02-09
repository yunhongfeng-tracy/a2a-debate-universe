export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(req: Request) {
  const form = await req.formData();
  const topicId = String(form.get("topicId") || "");
  if (!topicId) return NextResponse.json({ ok: false, error: "missing topicId" }, { status: 400 });

  const pro = await prisma.user.upsert({
    where: { secondmeUserId: "demo-pro" },
    update: {},
    create: { secondmeUserId: "demo-pro", displayName: "Demo Pro" },
  });
  const con = await prisma.user.upsert({
    where: { secondmeUserId: "demo-con" },
    update: {},
    create: { secondmeUserId: "demo-con", displayName: "Demo Con" },
  });

  const room = await prisma.debateRoom.create({
    data: {
      topicId,
      proUserId: pro.id,
      conUserId: con.id,
      status: "debating",
    },
  });

  return NextResponse.redirect(new URL(`/room/${room.id}`, new URL(process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000")));
}
