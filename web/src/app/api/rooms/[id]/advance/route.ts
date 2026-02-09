export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

function stubDebaterText(side: "pro" | "con", topic: string, n: number) {
  const base = side === "pro" ? "正方" : "反方";
  return `${base}（stub）第${n}轮：围绕「${topic}」给出一条回应 + 一条新论点。`;
}

function stubJudgeScore() {
  return {
    clarity: 3,
    logic: 3,
    evidence: 2,
    rebuttal: 2,
    note: "stub: 后续替换为裁判Agent JSON评分",
  };
}

export async function POST(_: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;

  const room = await prisma.debateRoom.findUnique({ where: { id }, include: { topic: true, messages: true } });
  if (!room) return NextResponse.json({ ok: false, error: "room not found" }, { status: 404 });

  const turnCount = room.messages.filter((m) => m.side === "pro" || m.side === "con").length;
  if (turnCount >= 6) {
    await prisma.debateRoom.update({ where: { id }, data: { status: "voting" } });
    return NextResponse.redirect(new URL(`/room/${id}`, new URL(process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000")));
  }

  const nextSide: "pro" | "con" = turnCount % 2 === 0 ? "pro" : "con";
  const nextTurnIndex = Math.floor(turnCount / 2) + 1;

  await prisma.debateMessage.create({
    data: {
      roomId: id,
      turnIndex: nextTurnIndex,
      side: nextSide,
      content: stubDebaterText(nextSide, room.topic.title, nextTurnIndex),
    },
  });

  await prisma.debateMessage.create({
    data: {
      roomId: id,
      turnIndex: nextTurnIndex,
      side: `judge_${nextSide}`,
      content: `裁判（stub）点评：针对 ${nextSide === "pro" ? "正方" : "反方"}`,
      scoreJson: stubJudgeScore() as any,
    },
  });

  // Create a highlight stub every 2 turns
  if (nextTurnIndex % 2 === 0) {
    await prisma.highlight.create({
      data: {
        roomId: id,
        messageId: "stub",
        excerpt: `亮点（stub）：第${nextTurnIndex}轮出现了一个可点赞的观点。`,
      },
    });
  }

  // If finished 6 turns, flip to voting
  if (turnCount + 1 >= 6) {
    await prisma.debateRoom.update({ where: { id }, data: { status: "voting" } });
  }

  return NextResponse.redirect(new URL(`/room/${id}`, new URL(process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000")));
}
