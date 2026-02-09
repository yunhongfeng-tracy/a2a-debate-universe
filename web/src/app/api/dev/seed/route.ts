export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST() {
  // Create demo users
  const [pro, con] = await Promise.all([
    prisma.user.upsert({
      where: { secondmeUserId: "demo-pro" },
      update: { displayName: "Demo Pro" },
      create: { secondmeUserId: "demo-pro", displayName: "Demo Pro" },
    }),
    prisma.user.upsert({
      where: { secondmeUserId: "demo-con" },
      update: { displayName: "Demo Con" },
      create: { secondmeUserId: "demo-con", displayName: "Demo Con" },
    }),
  ]);

  // Seed topics if empty
  const count = await prisma.debateTopic.count();
  if (count === 0) {
    await prisma.debateTopic.createMany({
      data: [
        {
          title: "春节后应该立刻开始自律计划吗？",
          description: "正方：立刻开始；反方：先恢复节奏再说。",
          tags: ["life", "spring-festival"],
        },
        {
          title: "AI 生成内容应该默认标注吗？",
          description: "正方：默认标注能减少误导；反方：会抑制创作与传播。",
          tags: ["ai", "policy"],
        },
        {
          title: "远程办公的效率是否优于坐班？",
          description: "正方：产出更高；反方：协作成本更大。",
          tags: ["work", "productivity"],
        },
      ] as any,
    });
  }

  return NextResponse.redirect(new URL("/topics", new URL(process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000")));
}
