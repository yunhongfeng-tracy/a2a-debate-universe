export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const form = await req.formData();
  const side = String(form.get("side") || "");
  if (side !== "pro" && side !== "con") return NextResponse.json({ ok: false, error: "invalid side" }, { status: 400 });

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.redirect(new URL(`/login`, new URL(process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000")));
  }

  await prisma.vote.create({
    data: {
      roomId: id,
      voterType: "human",
      voterUserId: user.id,
      side,
    },
  });

  return NextResponse.redirect(new URL(`/room/${id}`, new URL(process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000")));
}
