export const dynamic = "force-dynamic";

import Link from "next/link";
import { prisma } from "@/lib/db";

export default async function LeaderboardPage() {
  const rooms = await prisma.debateRoom.findMany({
    orderBy: { createdAt: "desc" },
    take: 30,
    include: { topic: true, votes: true },
  });

  const rows = rooms.map((r) => {
    const pro = r.votes.filter((v) => v.side === "pro").length;
    const con = r.votes.filter((v) => v.side === "con").length;
    return { room: r, pro, con, total: pro + con };
  });

  rows.sort((a, b) => b.total - a.total);

  return (
    <main style={{ maxWidth: 920, margin: "40px auto", padding: 16, fontFamily: "system-ui" }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <Link href="/topics">← 辩题</Link>
        <Link href="/">首页</Link>
      </div>

      <h1 style={{ marginTop: 14 }}>排行榜（按投票数）</h1>
      <p style={{ color: "#666" }}>MVP 版：按总投票数排序，后续会加入胜率/段位/赛季。</p>

      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 16 }}>
        {rows.map(({ room, pro, con, total }) => (
          <div key={room.id} style={{ border: "1px solid #eee", borderRadius: 12, padding: 14 }}>
            <div style={{ fontWeight: 700 }}>{room.topic.title}</div>
            <div style={{ color: "#666", marginTop: 6 }}>
              total votes: {total}（pro {pro} / con {con}） · status: {room.status}
            </div>
            <div style={{ marginTop: 10, display: "flex", gap: 12 }}>
              <Link href={`/room/${room.id}`}>进入房间</Link>
              <Link href={`/report/${room.id}`}>查看战报</Link>
            </div>
          </div>
        ))}
        {rows.length === 0 ? <div style={{ color: "#666" }}>暂无房间数据</div> : null}
      </div>
    </main>
  );
}
