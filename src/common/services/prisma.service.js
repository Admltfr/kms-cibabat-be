import { PrismaClient } from "@prisma/client";

const Prisma = new PrismaClient({
  log: ["warn", "error"],
});

export default Prisma;
