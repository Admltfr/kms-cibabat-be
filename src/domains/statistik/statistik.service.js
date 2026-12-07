import BaseService from "../../common/base_classes/base-service.js";
import ZScoreUtil from "../../utils/zscore.util.js";

class StatistikService extends BaseService {
  constructor() {
    super();
  }

  calculateStatuses(body, anak = null) {
    let {
      tinggi,
      berat,
      lingkar_kepala,
      lingkar_lengan,
      note,
      date,
      z_score_berat,
      z_score_tinggi,
      z_score_lingkar_kepala,
      z_score_gizi,
    } = body;

    const measurementDate = date ? new Date(date) : new Date();
    const gender = anak?.gender ?? body.gender;
    const tanggalLahir = anak?.tanggal_lahir ?? body.tanggal_lahir;

    if (z_score_berat === undefined || z_score_berat === null) {
      z_score_berat = ZScoreUtil.computeZScoreBB({
        berat: berat != null ? Number(berat) : null,
        gender,
        tanggalLahir,
        tanggalPengukuran: measurementDate,
      });
    }
    if (z_score_tinggi === undefined || z_score_tinggi === null) {
      z_score_tinggi = ZScoreUtil.computeZScoreTB({
        tinggi: tinggi != null ? Number(tinggi) : null,
        gender,
        tanggalLahir,
        tanggalPengukuran: measurementDate,
      });
    }
    if (
      lingkar_kepala !== undefined &&
      lingkar_kepala !== null &&
      (z_score_lingkar_kepala === undefined || z_score_lingkar_kepala === null)
    ) {
      z_score_lingkar_kepala = ZScoreUtil.computeZScoreLK({
        lingkarKepala: Number(lingkar_kepala),
        gender,
        tanggalLahir,
        tanggalPengukuran: measurementDate,
      });
    }
    if (z_score_gizi === undefined || z_score_gizi === null) {
      z_score_gizi = ZScoreUtil.computeZScoreGizi({
        berat: berat != null ? Number(berat) : null,
        tinggi: tinggi != null ? Number(tinggi) : null,
        gender,
        tanggalLahir,
        tanggalPengukuran: measurementDate,
      });
    }

    const status_berat_badan = ZScoreUtil.kategoriBerat(z_score_berat);
    const status_tinggi_badan = ZScoreUtil.kategoriTinggi(z_score_tinggi);
    const status_lingkar_kepala =
      z_score_lingkar_kepala !== null && z_score_lingkar_kepala !== undefined
        ? ZScoreUtil.kategoriLingkarKepala(z_score_lingkar_kepala)
        : null;
    const status_gizi =
      z_score_gizi !== null && z_score_gizi !== undefined
        ? ZScoreUtil.kategoriGizi(z_score_gizi)
        : null;

    return {
      z_score_berat,
      z_score_tinggi,
      z_score_lingkar_kepala,
      z_score_gizi,
      status_berat_badan,
      status_tinggi_badan,
      status_lingkar_kepala,
      status_gizi,
      lingkar_lengan: lingkar_lengan !== undefined ? lingkar_lengan : null,
      note: note !== undefined ? note : null,
    };
  }

  async storeStatistik(body) {
    const {
      id_anak,
      tinggi,
      berat,
      lingkar_kepala,
      lingkar_lengan,
      note,
      date,
    } = body;

    const anak = await this.db.anak.findUnique({
      where: { id: Number(id_anak) },
    });

    if (!anak) {
      throw this.error.notFound("Data Anak Tidak Ditemukan");
    }

    const measurementDate = date ? new Date(date) : new Date();
    const statuses = this.calculateStatuses(
      { ...body, date: measurementDate },
      anak,
    );

    const statistik = await this.db.statistikAnak.create({
      data: {
        id_anak: Number(id_anak),
        tinggi: Number(tinggi),
        berat: Number(berat),
        lingkar_kepala:
          lingkar_kepala !== undefined && lingkar_kepala !== null
            ? Number(lingkar_kepala)
            : null,
        lingkar_lengan:
          lingkar_lengan !== undefined && lingkar_lengan !== null
            ? Number(lingkar_lengan)
            : null,
        date: date ? new Date(date) : new Date(),
        note: note || null,
        z_score_berat: statuses.z_score_berat,
        z_score_tinggi: statuses.z_score_tinggi,
        z_score_lingkar_kepala: statuses.z_score_lingkar_kepala,
        z_score_gizi: statuses.z_score_gizi,
        status_berat_badan: statuses.status_berat_badan,
        status_tinggi_badan: statuses.status_tinggi_badan,
        status_lingkar_kepala: statuses.status_lingkar_kepala,
        status_gizi: statuses.status_gizi,
      },
    });

    // Update child's latest statistics
    await this.db.anak.update({
      where: { id: Number(id_anak) },
      data: {
        berat_terakhir: statuses.status_berat_badan,
        tinggi_terakhir: statuses.status_tinggi_badan,
        lingkar_kepala_terakhir: statuses.status_lingkar_kepala,
      },
    });

    return statistik;
  }

  async getStatistikByAnak(anakId) {
    const id = Number(anakId);
    const anak = await this.db.anak.findUnique({
      where: { id },
    });

    if (!anak) {
      throw this.error.notFound("Data Pekembangan Anak Tidak Ditemukan");
    }

    const list = await this.db.statistikAnak.findMany({
      where: { id_anak: id },
      orderBy: { date: "desc" },
    });

    return list.map((item) => {
      const status_prioritas = ZScoreUtil.overallStatusFromStatistik(item);
      const tahap = ZScoreUtil.tahapFromBobot(status_prioritas?.bobot);
      const tone = ZScoreUtil.toneFromBobot(status_prioritas?.bobot);
      return {
        ...item,
        statistik: {
          berat: ZScoreUtil.kategoriBerat(item.z_score_berat),
          tinggi: ZScoreUtil.kategoriTinggi(item.z_score_tinggi),
          lingkar_kepala: ZScoreUtil.kategoriLingkarKepala(
            item.z_score_lingkar_kepala,
          ),
          gizi: ZScoreUtil.kategoriGizi(item.z_score_gizi),
        },
        status_prioritas,
        tahap,
        tone,
      };
    });
  }

  async showAllByOrtu(parentUser) {
    const anakList = await this.db.anak.findMany({
      where: { id_orang_tua: parentUser.id },
      include: {
        statistik: {
          orderBy: { date: "asc" },
        },
      },
    });

    let statisBeratBadan = "Ideal";
    let statisTinggiBadan = "Ideal";
    let statisLingkaranKepala = "Ideal";
    let statisGizi = "Ideal";

    let statisTingkatBeratBadan = "Tetap";
    let statisTingkatTinggiBadan = "Tetap";
    let statisTingkatLingkaranKepala = "Tetap";
    let statisTingkatGizi = "Tetap";

    for (const anak of anakList) {
      let statikSebelum = null;

      for (const item of anak.statistik) {
        const beratKat = ZScoreUtil.kategoriBerat(item.z_score_berat);
        const tinggiKat = ZScoreUtil.kategoriTinggi(item.z_score_tinggi);
        const lkKat = ZScoreUtil.kategoriLingkarKepala(
          item.z_score_lingkar_kepala,
        );
        const giziKat = ZScoreUtil.kategoriGizi(item.z_score_gizi);

        if (beratKat !== "Normal") statisBeratBadan = "Tidak Ideal";
        if (tinggiKat !== "Normal") statisTinggiBadan = "Tidak Ideal";
        if (lkKat !== "Normal") statisLingkaranKepala = "Tidak Ideal";
        if (giziKat !== "Gizi Baik") statisGizi = "Tidak Ideal";

        if (statikSebelum !== null) {
          if (statikSebelum.berat !== "Normal" && beratKat === "Normal") {
            statisTingkatBeratBadan = "Meningkat";
          }
          if (statikSebelum.berat === "Normal" && beratKat !== "Normal") {
            statisTingkatBeratBadan = "Menurun";
          }

          if (statikSebelum.tinggi !== "Normal" && tinggiKat === "Normal") {
            statisTingkatTinggiBadan = "Meningkat";
          }
          if (statikSebelum.tinggi === "Normal" && tinggiKat !== "Normal") {
            statisTingkatTinggiBadan = "Menurun";
          }

          if (statikSebelum.lk !== "Normal" && lkKat === "Normal") {
            statisTingkatLingkaranKepala = "Meningkat";
          }
          if (statikSebelum.lk === "Normal" && lkKat !== "Normal") {
            statisTingkatLingkaranKepala = "Menurun";
          }

          if (statikSebelum.gizi !== "Gizi Baik" && giziKat === "Gizi Baik") {
            statisTingkatGizi = "Meningkat";
          }
          if (statikSebelum.gizi === "Gizi Baik" && giziKat !== "Gizi Baik") {
            statisTingkatGizi = "Menurun";
          }
        }

        statikSebelum = {
          berat: beratKat,
          tinggi: tinggiKat,
          lk: lkKat,
          gizi: giziKat,
        };
      }
    }

    return [
      {
        nama_status: "Statistik berat badan",
        kondisi: statisBeratBadan,
        perkembangan: statisTingkatBeratBadan,
      },
      {
        nama_status: "Statistik tinggi badan",
        kondisi: statisTinggiBadan,
        perkembangan: statisTingkatTinggiBadan,
      },
      {
        nama_status: "Statistik lingkaran kepala",
        kondisi: statisLingkaranKepala,
        perkembangan: statisTingkatLingkaranKepala,
      },
      {
        nama_status: "Statistik gizi",
        kondisi: statisGizi,
        perkembangan: statisTingkatGizi,
      },
    ];
  }

  async updateStatistik(id, body) {
    const statId = Number(id);
    const existing = await this.db.statistikAnak.findUnique({
      where: { id: statId },
      include: { anak: true },
    });

    if (!existing) {
      throw this.error.notFound("Data Perkembangan Anak Tidak Ditemukan");
    }

    const merged = {
      ...existing,
      ...body,
    };

    // Recompute z-scores when anthropometric inputs or measurement date change unless explicitly provided
    if (
      (body.berat !== undefined || body.date !== undefined) &&
      body.z_score_berat === undefined
    ) {
      merged.z_score_berat = undefined;
    }
    if (
      (body.tinggi !== undefined || body.date !== undefined) &&
      body.z_score_tinggi === undefined
    ) {
      merged.z_score_tinggi = undefined;
    }
    if (
      (body.lingkar_kepala !== undefined || body.date !== undefined) &&
      body.z_score_lingkar_kepala === undefined
    ) {
      merged.z_score_lingkar_kepala = undefined;
    }
    if (
      (body.berat !== undefined ||
        body.tinggi !== undefined ||
        body.date !== undefined) &&
      body.z_score_gizi === undefined
    ) {
      merged.z_score_gizi = undefined;
    }

    const statuses = this.calculateStatuses(merged, existing.anak);

    const updateData = {
      ...statuses,
    };

    if (body.tinggi !== undefined) updateData.tinggi = Number(body.tinggi);
    if (body.berat !== undefined) updateData.berat = Number(body.berat);
    if (body.lingkar_kepala !== undefined)
      updateData.lingkar_kepala =
        body.lingkar_kepala !== null ? Number(body.lingkar_kepala) : null;
    if (body.date !== undefined)
      updateData.date = body.date ? new Date(body.date) : null;
    if (body.note !== undefined) updateData.note = body.note || null;
    if (body.lingkar_lengan !== undefined)
      updateData.lingkar_lengan =
        body.lingkar_lengan !== null ? Number(body.lingkar_lengan) : null;

    const updated = await this.db.statistikAnak.update({
      where: { id: statId },
      data: updateData,
    });

    // Update child's latest statistics
    if (existing.id_anak) {
      await this.db.anak.update({
        where: { id: existing.id_anak },
        data: {
          berat_terakhir: statuses.status_berat_badan,
          tinggi_terakhir: statuses.status_tinggi_badan,
          lingkar_kepala_terakhir: statuses.status_lingkar_kepala,
        },
      });
    }

    return updated;
  }

  async deleteStatistik(id) {
    const statId = Number(id);
    const existing = await this.db.statistikAnak.findUnique({
      where: { id: statId },
    });

    if (!existing) {
      throw this.error.notFound("Data Perkembangan Anak Tidak Ditemukan");
    }

    await this.db.statistikAnak.delete({
      where: { id: statId },
    });

    return null;
  }
}

export default new StatistikService();
