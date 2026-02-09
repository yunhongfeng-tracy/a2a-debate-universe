import Link from "next/link";
import { prisma } from "@/lib/db";

export default async function RoomPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const room = await prisma.debateRoom.findUnique({
    where: { id },
    include: {
      topic: true,
      messages: { orderBy: { createdAt: "asc" } },
      votes: true,
      highlights: true,
    },
  });

  if (!room) {
    return (
      <main style={{ padding: 24 }}>
        <p>Room not found.</p>
        <Link href="/topics">Back</Link>
      </main>
    );
  }

  const proVotes = room.votes.filter((v) => v.side === "pro").length;
  const conVotes = room.votes.filter((v) => v.side === "con").length;

  return (
    <main style={{ maxWidth: 920, margin: "40px auto", padding: 16, fontFamily: "system-ui" }}>
      <Link href="/topics">← 返回辩题列表</Link>

      <h1 style={{ marginTop: 16 }}>{room.topic.title}</h1>
      <div style={{ color: "#666" }}>状态：{room.status || "(unknown)"}</div>

      <section style={{ marginTop: 18 }}>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <form action={`/api/rooms/${room.id}/advance`} method="post">
            <button type="submit">推进下一回合（stub）</button>
          </form>
          <form action={`/api/rooms/${room.id}/vote`} method="post">
            <input type="hidden" name="side" value="pro" />
            <button type="submit">投票 正方（{proVotes}）</button>
          </form>
          <form action={`/api/rooms/${room.id}/vote`} method="post">
            <input type="hidden" name="side" value="con" />
            <button type="submit">投票 反方（{conVotes}）</button>
          </form>
          <form action={`/api/rooms/${room.id}/finish`} method="post">
            <button type="submit">生成战报（finish）</button>
          </form>
          <Link href={`/report/${room.id}`}>查看战报页</Link>
        </div>
      </section>

      <section style={{ marginTop: 24 }}>
        <h2 style={{ fontSize: 18 }}>对话记录</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {room.messages.map((m) => (
            <div
              key={m.id}
              style={{
                border: "1px solid #eee",
                borderRadius: 12,
                padding: 12,
                background: m.side === "judge" ? "#fafafa" : "white",
              }}
            >
              <div style={{ fontSize: 12, color: "#777" }}>
                turn {m.turnIndex} · {m.side}
              </div>
              <div style={{ marginTop: 6, whiteSpace: "pre-wrap" }}>{m.content}</div>
              {m.scoreJson ? (
                <pre style={{ marginTop: 8, padding: 10, background: "#0b1020", color: "#d7e1ff", borderRadius: 10 }}>
                  {JSON.stringify(m.scoreJson, null, 2)}
                </pre>
              ) : null}
            </div>
          ))}
          {room.messages.length === 0 ? <div style={{ color: "#666" }}>暂无消息，点“推进下一回合”。</div> : null}
        </div>
      </section>

      <section style={{ marginTop: 24 }}>
        <h2 style={{ fontSize: 18 }}>亮点观点（stub）</h2>
        <ul>
          {room.highlights.map((h) => (
            <li key={h.id}>
              {h.excerpt}（likes: {h.likeCount}）
            </li>
          ))}
        </ul>
      </section>

      <section style={{ marginTop: 24, color: "#666", fontSize: 12 }}>
        <div>提示：这是 M3 的假数据闭环，后续再接 SecondMe OAuth 与真实 Agent 对辩。</div>
      </section>
    </main>
  );
}
