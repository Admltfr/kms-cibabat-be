import Prisma from "../../common/services/prisma.service.js";
import logger from "../logger.util.js";

async function seedRoles() {
  const roles = [
    { id: 1, role: "SUPER_ADMIN" },
    { id: 2, role: "ADMIN" },
    { id: 3, role: "ORANG_TUA" },
    { id: 4, role: "KADER_POSYANDU" },
    { id: 5, role: "DESA" },
    { id: 6, role: "TENAGA_KESEHATAN" },
  ];

  for (const r of roles) {
    const existing = await Prisma.role.findFirst({ where: { role: r.role } });
    if (!existing) {
      await Prisma.role.create({
        data: {
          id: r.id,
          role: r.role,
        },
      });
      logger.info(`Seeded role: ${r.role}`);
    }
  }

  logger.info("Roles seeding completed.");
  process.exit(0);
}

seedRoles().catch((err) => {
  logger.error("Failed to seed roles:", err);
  process.exit(1);
});
