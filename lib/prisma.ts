// lib/prisma.ts
// Why does this file exist?
// In development, Next.js reloads files constantly (Fast Refresh / HMR).
// If you wrote `new PrismaClient()` directly in every API route, each reload
// would open brand-new PostgreSQL connections until Postgres hits its connection
// limit ("too many clients already") and crashes!
//
// Storing the single instance on `globalThis` ensures we reuse the SAME
// PrismaClient across hot reloads in dev, while creating a clean single
// instance in production.

import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
