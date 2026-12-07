-- DropForeignKey
ALTER TABLE "data_anak" DROP CONSTRAINT "data_anak_id_desa_fkey";

-- DropForeignKey
ALTER TABLE "data_anak" DROP CONSTRAINT "data_anak_id_posyandu_fkey";

-- DropForeignKey
ALTER TABLE "data_posyandu" DROP CONSTRAINT "data_posyandu_id_desa_fkey";

-- DropForeignKey
ALTER TABLE "reminders" DROP CONSTRAINT "reminders_id_desa_fkey";

-- DropForeignKey
ALTER TABLE "users" DROP CONSTRAINT "users_id_desa_fkey";

-- DropForeignKey
ALTER TABLE "users" DROP CONSTRAINT "users_id_posyandu_fkey";

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_id_desa_fkey" FOREIGN KEY ("id_desa") REFERENCES "data_desa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_id_posyandu_fkey" FOREIGN KEY ("id_posyandu") REFERENCES "data_posyandu"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "data_posyandu" ADD CONSTRAINT "data_posyandu_id_desa_fkey" FOREIGN KEY ("id_desa") REFERENCES "data_desa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "data_anak" ADD CONSTRAINT "data_anak_id_desa_fkey" FOREIGN KEY ("id_desa") REFERENCES "data_desa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "data_anak" ADD CONSTRAINT "data_anak_id_posyandu_fkey" FOREIGN KEY ("id_posyandu") REFERENCES "data_posyandu"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reminders" ADD CONSTRAINT "reminders_id_desa_fkey" FOREIGN KEY ("id_desa") REFERENCES "data_desa"("id") ON DELETE CASCADE ON UPDATE CASCADE;
