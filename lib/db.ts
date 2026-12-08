import { Prisma, PrismaClient } from "@prisma/client";
import { config } from "./config";
const globalDb = globalThis as unknown as { prisma?: PrismaClient };
export const db =
  globalDb.prisma ||
  new PrismaClient({
    datasourceUrl: process.env.DATABASE_URL || "file:../storage/sgdj.db",
  });
if (process.env.NODE_ENV !== "production") globalDb.prisma = db;

export function ensureDemoUser(tx: Prisma.TransactionClient) {
  return tx.user.upsert({
    where: { id: config.userId },
    create: { id: config.userId, name: config.userName },
    update: {},
  });
}
