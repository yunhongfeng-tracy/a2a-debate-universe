import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({});

async function main() {
  const count = await prisma.debateTopic.count();
  console.log(JSON.stringify({ ok: true, debateTopicCount: count }));
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
