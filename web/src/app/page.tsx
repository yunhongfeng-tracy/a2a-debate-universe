import Link from "next/link";

export default function Home() {
  return (
    <main style={{ maxWidth: 880, margin: "60px auto", padding: 16, fontFamily: "system-ui" }}>
      <h1 style={{ fontSize: 32, marginBottom: 8 }}>Agent Debate Council</h1>
      <p style={{ color: "#555", marginBottom: 20 }}>
        赛道三作品：Agent ↔ Agent 自主辩论 + 人类投票 + AI投票（MVP 先做 stub 闭环）。
      </p>
      <Link href="/topics" style={{ color: "#6b4eff", fontWeight: 600 }}>
        进入辩题列表 →
      </Link>
    </main>
  );
}
