# 部署到 Vercel（AI辩论小宇宙）

> 目标：拿到一个公网 HTTPS 域名，跑通 SecondMe OAuth 回调。

## 0. 前置准备
- 你需要一个 Vercel 账号
- 代码需要在 GitHub 仓库（Vercel 从仓库自动部署）

## 1. 代码结构说明
- Next.js 项目在：`web/`
- 仓库根目录有 docs/spec/devlog 等

Vercel 需要把 Root Directory 指到 `web`。

## 2. 在 Vercel 创建项目
1) Vercel → Add New → Project
2) Import Git Repository
3) 进入配置：
   - **Root Directory**: `web`
   - Framework Preset: Next.js（会自动识别）

## 3. 配置环境变量（非常关键）
在 Vercel 项目 Settings → Environment Variables 添加：

- `DATABASE_URL` = `file:./dev.db`
  - MVP 阶段可用（SQLite 会写到 serverless 运行时，适合演示，不适合长期）

- `SECONDME_CLIENT_ID` = 你的 Client ID
- `SECONDME_CLIENT_SECRET` = 你的 Client Secret
- `SECONDME_AUTHORIZE_URL` = `https://go.second.me/oauth/`
- `SECONDME_TOKEN_URL` = `https://app.mindos.com/gate/lab/api/oauth/token/code`
- `SECONDME_API_BASE` = `https://app.mindos.com/gate/lab`

- `SECONDME_REDIRECT_URI` = `https://<你的vercel域名>/api/auth/callback`
  - 注意：必须和 SecondMe 后台配置的回调 URL 完全一致

> 建议：先 Deploy 一次拿到域名，再回头把 `SECONDME_REDIRECT_URI` 配上。

## 4. SecondMe 后台同步修改回调
把回调从：
- `http://localhost:3000/api/auth/callback`
改成：
- `https://<你的vercel域名>/api/auth/callback`

## 5. 验收测试（上线后）
- 打开：`https://<vercel域名>/` 能看到首页
- 打开：`https://<vercel域名>/api/auth/secondme/start`
  - 应跳转到 `go.second.me/oauth/`
- 授权后回调应落到：`/api/auth/callback` 并跳转到 `/topics`

## 6. 已知限制（后续要升级）
- 目前数据库是 SQLite 文件，适合 demo，不适合生产。
  - 后续建议迁移到 Postgres（Neon/Supabase）
- 目前房间推进仍是 stub，后续再接 A2A 真对话。
