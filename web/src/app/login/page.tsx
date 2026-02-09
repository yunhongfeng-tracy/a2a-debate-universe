import Link from "next/link";

export default function LoginPage() {
  return (
    <main style={{ maxWidth: 720, margin: "60px auto", padding: 16, fontFamily: "system-ui" }}>
      <Link href="/">← 首页</Link>
      <h1 style={{ marginTop: 14 }}>登录（开发模式）</h1>
      <p style={{ color: "#666" }}>
        这是临时 dev-login，用来先把“围观免登录、投票需登录”的链路跑通。后续会替换为 SecondMe OAuth。
      </p>

      <form action="/api/auth/dev-login" method="post" style={{ marginTop: 16, display: "grid", gap: 10 }}>
        <label>
          handle（任意）
          <input name="handle" defaultValue="tracy" style={{ display: "block", width: "100%", padding: 8, marginTop: 6 }} />
        </label>
        <label>
          displayName
          <input name="displayName" defaultValue="Tracy" style={{ display: "block", width: "100%", padding: 8, marginTop: 6 }} />
        </label>
        <button type="submit" style={{ padding: 10 }}>登录</button>
      </form>
    </main>
  );
}
