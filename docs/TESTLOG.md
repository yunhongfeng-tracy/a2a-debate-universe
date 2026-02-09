# 测试记录（TESTLOG）

## 记录格式
- 时间：
- 模块：
- 用例：
- 预期：
- 实际：
- 结论：PASS/FAIL
- 证据：日志/截图/链接

---

## 2026-02-09
- 时间：初始化
- 模块：repo
- 用例：目录结构、文档存在
- 结论：PASS

- 时间：2026-02-09
- 模块：M1 web skeleton
- 用例：next build
- 预期：exit 0
- 实际：PASS
- 结论：PASS
- 证据：`npm run build`

- 时间：2026-02-09
- 模块：M1 web skeleton
- 用例：health endpoint
- 预期：GET /api/health 返回 {ok:true}
- 实际：PASS
- 结论：PASS
- 证据：curl http://127.0.0.1:3005/api/health

- 时间：2026-02-09
- 模块：M2 prisma
- 用例：migrate + smoke test
- 预期：迁移成功；smoke test 输出 {ok:true}
- 实际：PASS（{ok:true,"debateTopicCount":0}）
- 结论：PASS
- 证据：`npx prisma migrate dev` + `node scripts/prisma-smoke-test.mjs`

- 时间：2026-02-09
- 模块：M2 prisma
- 用例：next build
- 预期：build 通过
- 实际：PASS
- 结论：PASS
- 证据：`npm run build`

- 时间：2026-02-09
- 模块：M3 stub loop
- 用例：seed topics
- 预期：/topics 出现 3 个辩题
- 实际：PASS
- 结论：PASS
- 证据：POST /api/dev/seed 后访问 /topics

- 时间：2026-02-09
- 模块：M3 stub loop
- 用例：create room + advance 1 turn
- 预期：创建房间后 /room/:id 页面出现“正方（stub）第1轮”
- 实际：PASS
- 结论：PASS
- 证据：HTTP e2e 脚本输出匹配文本

- 时间：2026-02-09
- 模块：M3 advance multi-round
- 用例：同一房间推进 6 次（正反各3轮）
- 预期：正方 stub 第1-3轮各出现一次；反方 stub 第1-3轮各出现一次；无 500
- 实际：PASS（修复 judge 消息唯一约束冲突后）
- 结论：PASS
- 证据：HTTP 脚本输出 pro1-3 ok, con1-3 ok

- 时间：2026-02-09
- 模块：M4 report/leaderboard
- 用例：战报页渲染
- 预期：/report/:id 页面包含“战报”
- 实际：PASS
- 结论：PASS
- 证据：next start 下 curl /report/:id grep 战报

- 时间：2026-02-09
- 模块：M4 report/leaderboard
- 用例：排行榜渲染
- 预期：/leaderboard 页面包含“排行榜”
- 实际：PASS
- 结论：PASS
- 证据：next start 下 curl /leaderboard grep 排行榜

- 时间：2026-02-09
- 模块：M5 auth session
- 用例：投票必须登录
- 预期：未登录 POST /vote 跳转 /login；登录后带 cookie 投票成功
- 实际：PASS
- 结论：PASS
- 证据：e2e 脚本输出 vote_without_login:redirect_ok / vote_with_login:ok

- 时间：2026-02-09
- 模块：M6 secondme oauth
- 用例：start 生成授权跳转
- 预期：302/307 跳转到 https://go.second.me/oauth/；参数包含 client_id/redirect_uri/response_type=code/state；并设置 secondme_oauth_state cookie
- 实际：PASS
- 结论：PASS
- 证据：脚本输出 redirect_to=go.second.me/oauth/?... + cookie 存在
