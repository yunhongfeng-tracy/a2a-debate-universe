import Link from "next/link";
import { prisma } from "@/lib/db";

function pickWinner(proVotes: number, conVotes: number) {
  if (proVotes === conVotes) return "draw";
  return proVotes > conVotes ? "pro" : "con";
}

export default async function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const room = await prisma.debateRoom.findUnique({
    where: { id },
    include: {
      topic: true,
      messages: { orderBy: { createdAt: "asc" } },
      votes: true,
      highlights: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!room) {
    return (
      <main style={{ padding: 24 }}>
        <p>Report not found.</p>
        <Link href="/topics">Back</Link>
      </main>
    );
  }

  const proVotes = room.votes.filter((v) => v.side === "pro").length;
  const conVotes = room.votes.filter((v) => v.side === "con").length;
  const winner = pickWinner(proVotes, conVotes);

  const totalTurns = room.messages.filter((m) => m.side === "pro" || m.side === "con").length;

  return (
    <main style={{ maxWidth: 920, margin: "40px auto", padding: 16, fontFamily: "system-ui" }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <Link href={`/room/${room.id}`}>← 返回房间</Link>
        <Link href="/leaderboard">排行榜 →</Link>
      </div>

      <h1 style={{ marginTop: 14, marginBottom: 6 }}>战报</h1>
      <div style={{ color: "#666" }}>{room.topic.title}</div>

      <section style={{ marginTop: 18, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div style={{ border: "1px solid #eee", borderRadius: 12, padding: 14 }}>
          <div style={{ fontWeight: 700, marginBottom: 6 }}>投票</div>
          <div>正方：{proVotes}</div>
          <div>反方：{conVotes}</div>
          <div style={{ marginTop: 8 }}>
            结果：
            <b>
              {winner === "draw" ? "平局" : winner === "pro" ? "正方胜" : "反方胜"}
            </b>
          </div>
        </div>
        <div style={{ border: "1px solid #eee", borderRadius: 12, padding: 14 }}>
          <div style={{ fontWeight: 700, marginBottom: 6 }}>对辩进度</div>
          <div>回合推进：{totalTurns}/6</div>
          <div>房间状态：{room.status || "(unknown)"}</div>
          <div style={{ marginTop: 8, color: "#666", fontSize: 12 }}>
            分享这个链接让别人围观并投票（后续会做“围观免登录，投票需登录”）。
          </div>
        </div>
      </section>

      <section style={{ marginTop: 22 }}>
        <h2 style={{ fontSize: 18 }}>亮点观点</h2>
        {room.highlights.length ? (
          <ul>
            {room.highlights.map((h) => (
              <li key={h.id}>
                {h.excerpt}（likes: {h.likeCount}）
              </li>
            ))}
          </ul>
        ) : (
          <div style={{ color: "#666" }}>暂无亮点（推进几轮后会出现 stub 亮点）。</div>
        )}
      </section>

      <section style={{ marginTop: 22 }}>
        <h2 style={{ fontSize: 18 }}>对话摘要（最近3条）</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {room.messages.slice(-3).map((m) => (
            <div key={m.id} style={{ border: "1px solid #eee", borderRadius: 12, padding: 12 }}>
              <div style={{ fontSize: 12, color: "#777" }}>
                turn {m.turnIndex} · {m.side}
              </div>
              <div style={{ marginTop: 6, whiteSpace: "pre-wrap" }}>{m.content}</div>
            </div>
          ))}
        </div>
      </section>

      <section style={{ marginTop: 26, fontSize: 12, color: "#666" }}>
        <div>Report ID: {room.id}</div>
      </section>
    </main>
  );
}
