import cron from "node-cron";
import Prisma from "../common/services/prisma.service.js";
import logger from "../utils/logger.util.js";

export async function deleteAnakOlderThan59Months() {
  try {
    const sixtyMonthsAgo = new Date();
    sixtyMonthsAgo.setMonth(sixtyMonthsAgo.getMonth() - 59);

    const anakToDelete = await Prisma.anak.findMany({
      where: {
        tanggal_lahir: {
          lte: sixtyMonthsAgo,
        },
      },
    });

    if (anakToDelete.length > 0) {
      const ids = anakToDelete.map((a) => a.id);
      await Prisma.statistikAnak.deleteMany({
        where: { id_anak: { in: ids } },
      });
      await Prisma.anak.deleteMany({
        where: { id: { in: ids } },
      });
      logger.info(
        `Deleted ${anakToDelete.length} children older than 59 months and their statistics.`,
      );
    }
  } catch (error) {
    logger.error("Error in deleteAnak cron:", error);
  }
}

// Scheduled daily at midnight (Asia/Jakarta)
export function initScheduledTasks() {
  cron.schedule(
    "0 0 * * *",
    async () => {
      logger.info("Running daily scheduled task: deleteAnakOlderThan59Months");
      await deleteAnakOlderThan59Months();
    },
    {
      timezone: "Asia/Jakarta",
    },
  );
}

// Run standalone if executed directly
if (process.argv[1]?.endsWith("delete-anak.cron.js")) {
  deleteAnakOlderThan59Months().then(() => process.exit(0));
}
