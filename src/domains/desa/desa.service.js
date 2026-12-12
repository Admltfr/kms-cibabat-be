import BaseService from "../../common/base_classes/base-service.js";
import ZScoreUtil from "../../utils/zscore.util.js";

const BOBOT_STATUS = {
  // 1 - 4 : Darurat
  "Gizi Buruk": 1,
  "Sangat Kurus": 2,
  Obesitas: 3,
  Mikrosefali: 4,
  Makrosefali: 4,

  // 5 - 9 : Perlu Intervensi
  "Sangat Pendek": 5,
  "Gizi Kurang": 6,
  Kurus: 7,
  Pendek: 8,
  "Gizi Lebih": 9,

  // 10 - 12 : Waspada
  "Berisiko Gizi Lebih": 10,
  "Beresiko Gizi Lebih": 10,
  Gemuk: 11,
  Tinggi: 12,

  // 13 : Normal
  Normal: 13,
  "Gizi Baik": 13,
};

function createEmptyStatistik(id_posyandu, nama_posyandu) {
  return {
    id_posyandu,
    nama_posyandu,
    jumlah_anak: 0,
    tahap: {
      darurat: 0,
      intervensi: 0,
      waspada: 0,
      normal: 0,
    },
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
      gizi_buruk: 0,
      gizi_kurang: 0,
      gizi_baik: 0,
      berisiko_gizi_lebih: 0,
      gizi_lebih: 0,
      obesitas: 0,
    },
  };
}

function tentukanTahapAnak(statuses) {
  const bobotList = statuses.map((status) => BOBOT_STATUS[status] ?? 13);
  const bobotTerkecil = Math.min(...bobotList);

  if (bobotTerkecil <= 4) return "darurat";
  if (bobotTerkecil <= 9) return "intervensi";
  if (bobotTerkecil <= 12) return "waspada";
  return "normal";
}

class DesaService extends BaseService {
  constructor() {
    super();
  }

  async getAllDesa() {
    return await this.db.desa.findMany({
      where: { deleted_at: null },
      orderBy: { id: "asc" },
    });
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

    const total = createEmptyStatistik(null, "Total Semua Posyandu");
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

      const statistik = createEmptyStatistik(posyandu.id, posyandu.nama);
      statistik.jumlah_anak = anakList.length;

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

        // GIZI (BB/TB)
        const statusGizi =
          ZScoreUtil.kategoriGizi(latestStatistik.z_score_gizi) ??
          latestStatistik.status_gizi;

        switch (statusGizi) {
          case "Gizi Buruk":
            statistik.gizi.gizi_buruk++;
            break;
          case "Gizi Kurang":
            statistik.gizi.gizi_kurang++;
            break;
          case "Gizi Baik":
            statistik.gizi.gizi_baik++;
            break;
          case "Berisiko Gizi Lebih":
          case "Beresiko Gizi Lebih":
            statistik.gizi.berisiko_gizi_lebih++;
            break;
          case "Gizi Lebih":
            statistik.gizi.gizi_lebih++;
            break;
          case "Obesitas":
            statistik.gizi.obesitas++;
            break;
        }

        // TAHAP PRIORITAS ANAK
        const tahapAnak = tentukanTahapAnak([
          latestStatistik.status_berat_badan,
          latestStatistik.status_tinggi_badan,
          latestStatistik.status_lingkar_kepala,
          statusGizi,
        ]);
        statistik.tahap[tahapAnak]++;
      }

      total.jumlah_anak += statistik.jumlah_anak;
      for (const k of Object.keys(total.tahap)) {
        total.tahap[k] += statistik.tahap[k];
      }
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
