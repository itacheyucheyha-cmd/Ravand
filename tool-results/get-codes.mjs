import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
const req = await db.projectRequest.findFirst({ select: { code: true, id: true } });
const ord = await db.order.findFirst({ select: { code: true, id: true, userId: true } });
const pay = await db.payment.findFirst({ select: { id: true, orderId: true } });
const usr = await db.user.findFirst({ select: { id: true, email: true, role: true } });
console.log(JSON.stringify({ req, ord, pay, usr }, null, 1));
await db.$disconnect();
