const { PrismaClient } = require("../src/generated/prisma");
const p = new PrismaClient();
(async () => {
  console.log(
    "products",
    await p.product.count(),
    "variants",
    await p.variant.count(),
    "users",
    await p.user.count(),
    "orders",
    await p.order.count(),
    "branches",
    await p.branch.count()
  );
  const b = await p.branch.findMany();
  console.log(b.map((x) => `${x.id}|${x.name}|${x.city}`).join("\n"));
  await p.$disconnect();
})();
