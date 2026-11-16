import BaseService from "../../common/base_classes/base-service.js";
import { hashPassword } from "../../utils/auth.util.js";
import Roles from "../../common/enums/user-roles.enum.js";

class DesaService extends BaseService {
  constructor() {
    super();
  }

  async getAllDesa() {
    return await this.db.desa.findMany({
      orderBy: { id: "asc" },
    });
  }

  async createDesa(body) {
    const { name, password } = body;
    const slugName = name.toLowerCase().replace(/[^a-z0-9]/g, "");
    const email = `${slugName}@gmail.com`;

    const existingEmail = await this.db.user.findFirst({
      where: { email },
    });

    if (existingEmail) {
      throw this.error.badRequest(`Email ${email} sudah digunakan`);
    }

    let role = await this.db.role.findFirst({
      where: { role: Roles.Desa },
    });

    if (!role) {
      role = await this.db.role.create({
        data: { role: Roles.Desa },
      });
    }

    const hashedPassword = await hashPassword(password);

    const result = await this.db.$transaction(async (tx) => {
      const desa = await tx.desa.create({
        data: { name },
      });

      const user = await tx.user.create({
        data: {
          nama: name,
          email,
          password: hashedPassword,
          id_desa: desa.id,
          id_role: role.id,
          status: true,
        },
      });

      return {
        desa: {
          id: desa.id,
          name: desa.name,
        },
        user: {
          email: user.email,
          role: Roles.Desa,
          status: true,
        },
      };
    });

    return result;
  }

  async deleteDesa(id) {
    const desaId = Number(id);
    const desa = await this.db.desa.findUnique({
      where: { id: desaId },
      include: {
        _count: {
          select: {
            posyandu: true,
            anak: true,
          },
        },
      },
    });

    if (!desa) {
      throw this.error.notFound("Desa tidak ditemukan");
    }

    if (desa._count.posyandu > 0 || desa._count.anak > 0) {
      throw this.error.badRequest(
        "Tidak bisa menghapus desa karena memiliki data posyandu atau anak yang terkait.",
      );
    }

    await this.db.desa.delete({
      where: { id: desaId },
    });

    return null;
  }

  async getStatistikDesa(id) {
    const desaId = Number(id);
    const desa = await this.db.desa.findUnique({
      where: { id: desaId },
      include: {
        posyandu: true,
      },
    });

    if (!desa) {
      throw this.error.notFound("Desa tidak ditemukan");
    }

    const fiveNineMonthsAgo = new Date();
    fiveNineMonthsAgo.setMonth(fiveNineMonthsAgo.getMonth() - 60);

    const total = {
      id_posyandu: null,
      nama_posyandu: "Total Semua Posyandu",
      jumlah_anak: 0,
      berat_badan: {
        gemuk: 0,
        normal: 0,
        kurus: 0,
        sangat_kurus: 0,
      },
      tinggi_badan: {
        tinggi: 0,
        normal: 0,
        pendek: 0,
        sangat_pendek: 0,
      },
      lingkar_kepala: {
        makrosefali: 0,
        normal: 0,
        mikrosefali: 0,
      },
      gizi: {
        normal: 0,
        kurang: 0,
        stunting: 0,
        obesitas: 0,
      },
    };

    const response = [];

    for (const posyandu of desa.posyandu) {
      const anakList = await this.db.anak.findMany({
        where: {
          id_posyandu: posyandu.id,
          tanggal_lahir: {
            gt: fiveNineMonthsAgo,
          },
          status: true,
        },
      });

      const statistik = {
        id_posyandu: posyandu.id,
        nama_posyandu: posyandu.nama,
        jumlah_anak: anakList.length,
        berat_badan: {
          gemuk: 0,
          normal: 0,
          kurus: 0,
          sangat_kurus: 0,
        },
        tinggi_badan: {
          tinggi: 0,
          normal: 0,
          pendek: 0,
          sangat_pendek: 0,
        },
        lingkar_kepala: {
          makrosefali: 0,
          normal: 0,
          mikrosefali: 0,
        },
        gizi: {
          normal: 0,
          kurang: 0,
          stunting: 0,
          obesitas: 0,
        },
      };

      for (const anak of anakList) {
        const latestStatistik = await this.db.statistikAnak.findFirst({
          where: { id_anak: anak.id },
          orderBy: { date: "desc" },
        });

        if (!latestStatistik) continue;

        // BERAT BADAN
        switch (latestStatistik.status_berat_badan) {
          case "Gemuk":
            statistik.berat_badan.gemuk++;
            break;
          case "Normal":
            statistik.berat_badan.normal++;
            break;
          case "Kurus":
            statistik.berat_badan.kurus++;
            break;
          case "Sangat Kurus":
            statistik.berat_badan.sangat_kurus++;
            break;
        }

        // TINGGI BADAN
        switch (latestStatistik.status_tinggi_badan) {
          case "Tinggi":
            statistik.tinggi_badan.tinggi++;
            break;
          case "Normal":
            statistik.tinggi_badan.normal++;
            break;
          case "Pendek":
            statistik.tinggi_badan.pendek++;
            break;
          case "Sangat Pendek":
            statistik.tinggi_badan.sangat_pendek++;
            break;
        }

        // LINGKAR KEPALA
        switch (latestStatistik.status_lingkar_kepala) {
          case "Makrosefali":
            statistik.lingkar_kepala.makrosefali++;
            break;
          case "Normal":
            statistik.lingkar_kepala.normal++;
            break;
          case "Mikrosefali":
            statistik.lingkar_kepala.mikrosefali++;
            break;
        }

        // GIZI
        if (
          latestStatistik.status_tinggi_badan === "Pendek" ||
          latestStatistik.status_tinggi_badan === "Sangat Pendek"
        ) {
          statistik.gizi.stunting++;
        } else if (
          latestStatistik.status_gizi === "Obesitas" ||
          latestStatistik.status_gizi === "Gizi Lebih" ||
          latestStatistik.status_gizi === "Beresiko Gizi Lebih"
        ) {
          statistik.gizi.obesitas++;
        } else if (
          latestStatistik.status_berat_badan === "Kurus" ||
          latestStatistik.status_berat_badan === "Sangat Kurus" ||
          latestStatistik.status_gizi === "Gizi Kurang" ||
          latestStatistik.status_gizi === "Gizi Buruk"
        ) {
          statistik.gizi.kurang++;
        } else {
          statistik.gizi.normal++;
        }
      }

      total.jumlah_anak += statistik.jumlah_anak;
      for (const k of Object.keys(total.berat_badan)) {
        total.berat_badan[k] += statistik.berat_badan[k];
      }
      for (const k of Object.keys(total.tinggi_badan)) {
        total.tinggi_badan[k] += statistik.tinggi_badan[k];
      }
      for (const k of Object.keys(total.lingkar_kepala)) {
        total.lingkar_kepala[k] += statistik.lingkar_kepala[k];
      }
      for (const k of Object.keys(total.gizi)) {
        total.gizi[k] += statistik.gizi[k];
      }

      response.push(statistik);
    }

    response.unshift(total);
    return response;
  }
}

export default new DesaService();
