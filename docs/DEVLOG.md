# 开发记录（DEVLOG）

> 原则：开发一个模块→测试一个模块→通过后再继续。
> 每个模块最多 5 次迭代尝试；超过则中断并告警。

## 2026-02-09

### M0 项目初始化（DONE）
- [x] 创建仓库目录 a2a-debate-council
- [x] 写入 spec.md / prompts.md

### M1 选择技术栈（TODO）
- 目标：确定 Next.js + 数据库（SQLite/Prisma）+ 部署方式（Vercel/Zeabur）
- 验收：本地能启动、健康检查通过

---

## 模块模板
### 模块：<name>
- 目标：
- 依赖：
- 变更：
- 测试：
  - [ ] 用例1
  - [ ] 用例2
- 结果：PASS/FAIL
- 迭代计数：1/5
- 备注：

### M1 技术栈与项目骨架（IN PROGRESS）
- 目标：Next.js(typescript, app router) 骨架跑通 + health check
- 变更：create-next-app → web/ 子目录；新增 /api/health
- 测试：
  - [x] npm run build
  - [x] npm run dev (port 3005) + curl / 200
  - [x] curl /api/health 返回 ok
- 结果：PASS
- 迭代计数：1/5

### M2 数据库（Prisma + SQLite）（PASS）
- 目标：引入数据库层，完成 schema + migrate + smoke test
- 变更：
  - web/ 引入 prisma@6 + @prisma/client@6（Prisma v7 在当前 Next/Turbopack 环境下触发 client-engine adapter 要求，先降级以保证稳定）
  - 新增 prisma/schema.prisma（User/Topic/Room/Message/Vote/Highlight）
  - 新增 web/.env（DATABASE_URL=file:./dev.db）
  - 新增 web/scripts/prisma-smoke-test.mjs
  - 移除 prisma.config.ts（会被 Next 编译且导致类型报错；Prisma v6 不需要）
- 测试：
  - [x] npx prisma generate
  - [x] npx prisma migrate dev
  - [x] node scripts/prisma-smoke-test.mjs 输出 ok
  - [x] npm run build
- 结果：PASS
- 迭代计数：3/5

### M3 房间闭环（stub 回合 + 投票）（PASS）
- 目标：不接模型、不接OAuth，跑通一局对辩闭环：选题→建房→推进回合→投票→战报页面雏形
- 变更：
  - 新增页面：/topics, /room/[id]
  - 新增 API：
    - POST /api/dev/seed（种子数据：demo用户 + 3个辩题）
    - POST /api/rooms（创建房间，demo-pro vs demo-con）
    - POST /api/rooms/[id]/advance（推进一回合：pro/con + judge stub + highlight stub）
    - POST /api/rooms/[id]/vote（投票 pro/con，匿名human）
  - 替换首页为项目入口 → /topics
- 测试：
  - [x] npm run build
  - [x] e2e (dev): seed → create room → advance → room page shows stub text
- 结果：PASS
- 迭代计数：1/5

### M3 修复：推进回合偶发 500（PASS）
- 问题：推进第2/4/6次时返回 500，Prisma 报 P2002 unique constraint (roomId, turnIndex, side)
- 原因：同一 turnIndex 下，正反双方都在生成 side=judge 的裁判消息，导致 judge 重复
- 修复：裁判消息 side 改为 judge_pro / judge_con
- 测试：推进 6 次，无 500，正反各 3 轮 ok
- 迭代计数：1/5

### M4 战报页 + 排行榜（PASS）
- 目标：形成可传播 Demo 形态：战报可分享 + 排行榜可浏览
- 变更：
  - 新增页面：/report/[id]（战报页）、/leaderboard（排行榜）
  - 新增 API：POST /api/rooms/[id]/finish（标记 finished 并跳转战报）
  - room 页面增加：生成战报按钮 + 战报链接
- 测试：
  - [x] npm run build
  - [x] next start + e2e：seed → create room → advance → vote → finish → report/leaderboard OK
- 结果：PASS
- 迭代计数：1/5

### M5 登录/会话（dev 版 OAuth 骨架）（PASS）
- 目标：先跑通“围观免登录、投票需登录”的产品链路，为后续 SecondMe OAuth 替换铺路
- 变更：
  - Prisma 增加 Session 表（token + userId + expiresAt）
  - 新增 auth lib：src/lib/auth/session.ts（创建/读取/删除会话，cookie=adc_session）
  - 新增页面：/login（开发模式登录页）
  - 新增 API：
    - POST /api/auth/dev-login（创建/更新 dev 用户并写入 session cookie）
    - POST /api/auth/logout（退出登录）
  - vote API 变更：未登录 → 302 跳转 /login；已登录 → 记录 voterUserId
- 测试：
  - [x] prisma migrate dev
  - [x] next build
  - [x] next start e2e：未登录投票跳 /login；dev-login 后带 cookie 投票成功
- 结果：PASS
- 迭代计数：1/5

### 文案/命名更新（PASS）
- 变更：应用名称统一改为「AI辩论小宇宙」
- 覆盖：首页、topics、README、spec
- 测试：npm run build
- 结果：PASS

### M6 SecondMe OAuth（起步：路由与会话打通，等待端点确认）（PASS*）
- 目标：接入 SecondMe OAuth 登录（用真实 secondmeUserId 建立本地 User + Session），替换 dev-login
- 已完成：
  - 新增 OAuth 入口：GET /api/auth/secondme/start（生成 state 并跳转授权页）
  - 新增回调：GET /api/auth/callback（校验 state → 换 token → 拉 user/info → 建 User + Session）
  - 凭证存放：.secrets/secondme-oauth.env（600 权限），web/.env.local（已加入 gitignore）
- 待确认：SecondMe OAuth 的 authorize/token 端点 URL（SECONDME_AUTHORIZE_URL / SECONDME_TOKEN_URL）
- 测试：npm run build
- 结果：PASS（端点未配置时会返回清晰错误，不会静默失败）
- 迭代计数：1/5

### M6 更新：填入 OAuth2 端点（PASS）
- 来源：OAuth2 集成指南 https://develop-docs.second.me/zh/docs/authentication/oauth2
- Authorize：https://go.second.me/oauth/
- Token(code)：https://app.mindos.com/gate/lab/api/oauth/token/code
- 同步修正：token 响应结构为 {code:0,data:{accessToken}}（与 v0 不同）
- 测试：/api/auth/secondme/start 跳转参数与 cookie 校验通过

### M7 部署准备（Vercel）（IN PROGRESS）
- 目标：部署到 Vercel，拿到 HTTPS 域名跑通 OAuth
- 变更：新增 docs/DEPLOY_VERSEL.md（部署步骤与环境变量清单）
- 测试：无（文档变更）
- 迭代计数：1/5
