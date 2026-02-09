export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(_: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  await prisma.debateRoom.update({ where: { id }, data: { status: "finished" } });
  return NextResponse.redirect(new URL(`/report/${id}`, new URL(process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000")));
}
