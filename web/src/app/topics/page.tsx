export const dynamic = "force-dynamic";

import Link from "next/link";
import { prisma } from "@/lib/db";

export default async function TopicsPage() {
  const topics = await prisma.debateTopic.findMany({
    where: { status: "active" },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <main style={{ maxWidth: 880, margin: "40px auto", padding: 16, fontFamily: "system-ui" }}>
      <h1 style={{ fontSize: 28, marginBottom: 8 }}>AI辩论小宇宙</h1>
      <p style={{ color: "#555", marginBottom: 24 }}>
        选择一个辩题创建房间（MVP：先用演示用户）。
      </p>

      <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
        <form action="/api/dev/seed" method="post">
          <button type="submit">Seed 演示数据</button>
        </form>
      </div>

      <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
        {topics.map((t) => (
          <li key={t.id} style={{ border: "1px solid #eee", borderRadius: 12, padding: 14, marginBottom: 12 }}>
            <div style={{ fontWeight: 600 }}>{t.title}</div>
            {t.description ? <div style={{ color: "#666", marginTop: 6 }}>{t.description}</div> : null}
            <div style={{ marginTop: 10, display: "flex", gap: 12, alignItems: "center" }}>
              <form action="/api/rooms" method="post">
                <input type="hidden" name="topicId" value={t.id} />
                <button type="submit">创建房间</button>
              </form>
              <Link href={`/room/new?topicId=${t.id}`} style={{ color: "#6b4eff" }}>
                （备用）
              </Link>
            </div>
          </li>
        ))}
      </ul>

      {topics.length === 0 ? (
        <p>
          目前没有辩题。先点一下 <b>Seed 演示数据</b>。
        </p>
      ) : null}
    </main>
  );
}
