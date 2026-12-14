-- DropForeignKey
ALTER TABLE `data_anak` DROP FOREIGN KEY `data_anak_id_orang_tua_fkey`;

-- DropIndex
DROP INDEX `data_anak_id_orang_tua_fkey` ON `data_anak`;

-- AddForeignKey
ALTER TABLE `data_anak` ADD CONSTRAINT `data_anak_id_orang_tua_fkey` FOREIGN KEY (`id_orang_tua`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
