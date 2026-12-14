-- DropForeignKey
ALTER TABLE "data_anak" DROP CONSTRAINT "data_anak_id_orang_tua_fkey";

-- AddForeignKey
ALTER TABLE "data_anak" ADD CONSTRAINT "data_anak_id_orang_tua_fkey" FOREIGN KEY ("id_orang_tua") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
