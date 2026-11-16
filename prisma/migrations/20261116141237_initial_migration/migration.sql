-- CreateTable
CREATE TABLE "role" (
    "id" SERIAL NOT NULL,
    "role" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "role_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "nama" TEXT NOT NULL,
    "username" TEXT,
    "email" TEXT,
    "password" TEXT NOT NULL,
    "alamat" TEXT,
    "id_role" INTEGER,
    "id_desa" INTEGER,
    "id_posyandu" INTEGER,
    "status" BOOLEAN DEFAULT false,
    "remember_token" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "data_desa" (
    "id" SERIAL NOT NULL,
    "name" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "data_desa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "data_posyandu" (
    "id" SERIAL NOT NULL,
    "nama" TEXT,
    "alamat" TEXT,
    "longitude" TEXT,
    "latitude" TEXT,
    "id_desa" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "data_posyandu_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "data_anak" (
    "id" SERIAL NOT NULL,
    "nama" TEXT NOT NULL,
    "panggilan" TEXT,
    "tanggal_lahir" DATE,
    "alamat" TEXT,
    "id_desa" INTEGER,
    "id_posyandu" INTEGER,
    "id_orang_tua" INTEGER,
    "nama_orang_tua" TEXT,
    "gender" TEXT,
    "image" TEXT,
    "berat_terakhir" TEXT,
    "tinggi_terakhir" TEXT,
    "lingkar_kepala_terakhir" TEXT,
    "status" BOOLEAN DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "data_anak_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "data_statistik_anak" (
    "id" SERIAL NOT NULL,
    "id_anak" INTEGER,
    "tinggi" DOUBLE PRECISION,
    "berat" DOUBLE PRECISION,
    "lingkar_kepala" DOUBLE PRECISION,
    "date" DATE,
    "z_score_tinggi" DOUBLE PRECISION,
    "z_score_berat" DOUBLE PRECISION,
    "z_score_lingkar_kepala" DOUBLE PRECISION,
    "status_berat_badan" TEXT,
    "status_tinggi_badan" TEXT,
    "status_lingkar_kepala" TEXT,
    "z_score_gizi" DOUBLE PRECISION,
    "status_gizi" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "data_statistik_anak_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "posts" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "read" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "posts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "comments" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "post_id" INTEGER NOT NULL,
    "content" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "comments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "artikel" (
    "id" SERIAL NOT NULL,
    "judul" TEXT NOT NULL,
    "kategori" TEXT NOT NULL,
    "image" TEXT,
    "penulis" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "artikel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reminders" (
    "id" SERIAL NOT NULL,
    "judul" TEXT NOT NULL,
    "deskripsi" TEXT NOT NULL,
    "tanggal_reminder" DATE NOT NULL,
    "id_desa" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "reminders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kategori" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "kategori_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_id_role_fkey" FOREIGN KEY ("id_role") REFERENCES "role"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_id_desa_fkey" FOREIGN KEY ("id_desa") REFERENCES "data_desa"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_id_posyandu_fkey" FOREIGN KEY ("id_posyandu") REFERENCES "data_posyandu"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "data_posyandu" ADD CONSTRAINT "data_posyandu_id_desa_fkey" FOREIGN KEY ("id_desa") REFERENCES "data_desa"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "data_anak" ADD CONSTRAINT "data_anak_id_desa_fkey" FOREIGN KEY ("id_desa") REFERENCES "data_desa"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "data_anak" ADD CONSTRAINT "data_anak_id_posyandu_fkey" FOREIGN KEY ("id_posyandu") REFERENCES "data_posyandu"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "data_anak" ADD CONSTRAINT "data_anak_id_orang_tua_fkey" FOREIGN KEY ("id_orang_tua") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "data_statistik_anak" ADD CONSTRAINT "data_statistik_anak_id_anak_fkey" FOREIGN KEY ("id_anak") REFERENCES "data_anak"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "posts" ADD CONSTRAINT "posts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "comments" ADD CONSTRAINT "comments_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "comments" ADD CONSTRAINT "comments_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "posts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reminders" ADD CONSTRAINT "reminders_id_desa_fkey" FOREIGN KEY ("id_desa") REFERENCES "data_desa"("id") ON DELETE SET NULL ON UPDATE CASCADE;
