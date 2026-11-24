-- CreateTable
CREATE TABLE "akun_perangkat_desa" (
    "id" SERIAL NOT NULL,
    "nama" TEXT NOT NULL,
    "username" TEXT,
    "email" TEXT,
    "password" TEXT NOT NULL,
    "jabatan" TEXT,
    "no_hp" TEXT,
    "alamat" TEXT,
    "id_desa" INTEGER NOT NULL,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "akun_perangkat_desa_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "akun_perangkat_desa_username_key" ON "akun_perangkat_desa"("username");

-- CreateIndex
CREATE UNIQUE INDEX "akun_perangkat_desa_email_key" ON "akun_perangkat_desa"("email");

-- AddForeignKey
ALTER TABLE "akun_perangkat_desa" ADD CONSTRAINT "akun_perangkat_desa_id_desa_fkey" FOREIGN KEY ("id_desa") REFERENCES "data_desa"("id") ON DELETE CASCADE ON UPDATE CASCADE;
