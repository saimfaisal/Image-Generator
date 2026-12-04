import dns from "node:dns";
import { PrismaClient } from "@prisma/client";

// Some Windows networks resolve Neon to IPv6 first even when the IPv6 route
// is unavailable. Prefer IPv4 so local development can reach the database.
dns.setDefaultResultOrder("ipv4first");

const globalForPrisma = globalThis;

export const prisma = globalForPrisma.prisma || new PrismaClient({
  log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
});

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
