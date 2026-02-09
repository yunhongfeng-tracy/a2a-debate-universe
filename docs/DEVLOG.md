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
