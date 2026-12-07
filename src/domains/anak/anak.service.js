import BaseService from "../../common/base_classes/base-service.js";
import ZScoreUtil from "../../utils/zscore.util.js";
import xlsx from "xlsx";
import fs from "fs-extra";
import moment from "moment-timezone";

class AnakService extends BaseService {
  constructor() {
    super();
  }

  async indexWithOrangTua(orangTua) {
    const fiveNineMonthsAgo = new Date();
    fiveNineMonthsAgo.setMonth(fiveNineMonthsAgo.getMonth() - 60);

    const anakList = await this.db.anak.findMany({
      where: {
        id_orang_tua: orangTua.id,
        tanggal_lahir: {
          gt: fiveNineMonthsAgo,
        },
      },
      orderBy: {
        tanggal_lahir: "asc",
      },
      include: {
        desa: true,
        posyandu: true,
      },
    });

    return anakList.map((item, index) => ({
      ...item,
      anak_ke: index + 1,
    }));
  }

  async storeWithOrangTua(orangTua, body) {
    const { nama, panggilan, tanggal_lahir, alamat, gender, image } = body;

    const anak = await this.db.anak.create({
      data: {
        nama,
        panggilan: panggilan || null,
        tanggal_lahir: new Date(tanggal_lahir),
        alamat: alamat || null,
        gender: gender || null,
        image: image || null,
        id_posyandu: orangTua.id_posyandu,
        id_desa: orangTua.id_desa,
        id_orang_tua: orangTua.id,
        status: false,
      },
    });

    return anak;
  }

  async indexWithKaderPosyandu(kader) {
    if (!kader || !kader.id_posyandu) {
      throw this.error.forbidden("User tidak memiliki posyandu");
    }

    const fiveNineMonthsAgo = new Date();
    fiveNineMonthsAgo.setMonth(fiveNineMonthsAgo.getMonth() - 60);

    const anakList = await this.db.anak.findMany({
      where: {
        id_posyandu: kader.id_posyandu,
        tanggal_lahir: {
          gt: fiveNineMonthsAgo,
        },
        status: true,
      },
      include: {
        orangTua: true,
      },
      orderBy: {
        id: "desc",
      },
    });

    const result = [];

    for (const item of anakList) {
      const latestStatistik = await this.db.statistikAnak.findFirst({
        where: { id_anak: item.id },
        orderBy: { date: "desc" },
      });

      let status_berat_terakhir = null;
      let status_tinggi_terakhir = null;
      let status_lingkaran_kepala_terakhir = null;
      let status_gizi_terakhir = null;
      let status_prioritas = null;
      let tahap = null;
      let tone = "unknown";
      let perlu_perhatian = false;

      let berat_badan = { gemuk: 0, normal: 0, kurus: 0, sangat_kurus: 0 };
      let tinggi_badan = { tinggi: 0, normal: 0, pendek: 0, sangat_pendek: 0 };
      let lingkar_kepala = { makrosefali: 0, normal: 0, mikrosefali: 0 };
      let gizi = {
        gizi_buruk: 0,
        gizi_kurang: 0,
        gizi_baik: 0,
        berisiko_gizi_lebih: 0,
        gizi_lebih: 0,
        obesitas: 0,
      };

      if (latestStatistik) {
        status_berat_terakhir = latestStatistik.status_berat_badan;
        status_tinggi_terakhir = latestStatistik.status_tinggi_badan;
        status_lingkaran_kepala_terakhir =
          latestStatistik.status_lingkar_kepala;
        status_gizi_terakhir = latestStatistik.status_gizi;

        status_prioritas = ZScoreUtil.overallStatusFromStatistik(latestStatistik);
        tahap = ZScoreUtil.tahapFromBobot(status_prioritas?.bobot);
        tone = ZScoreUtil.toneFromBobot(status_prioritas?.bobot);
        perlu_perhatian = tahap != null && tahap !== "normal";

        berat_badan = {
          gemuk: latestStatistik.status_berat_badan === "Gemuk" ? 1 : 0,
          normal: latestStatistik.status_berat_badan === "Normal" ? 1 : 0,
          kurus: latestStatistik.status_berat_badan === "Kurus" ? 1 : 0,
          sangat_kurus:
            latestStatistik.status_berat_badan === "Sangat Kurus" ? 1 : 0,
        };

        tinggi_badan = {
          tinggi: latestStatistik.status_tinggi_badan === "Tinggi" ? 1 : 0,
          normal: latestStatistik.status_tinggi_badan === "Normal" ? 1 : 0,
          pendek: latestStatistik.status_tinggi_badan === "Pendek" ? 1 : 0,
          sangat_pendek:
            latestStatistik.status_tinggi_badan === "Sangat Pendek" ? 1 : 0,
        };

        lingkar_kepala = {
          makrosefali:
            latestStatistik.status_lingkar_kepala === "Makrosefali" ? 1 : 0,
          normal: latestStatistik.status_lingkar_kepala === "Normal" ? 1 : 0,
          mikrosefali:
            latestStatistik.status_lingkar_kepala === "Mikrosefali" ? 1 : 0,
        };

        let giziKey = ZScoreUtil.classifyBBTB(latestStatistik.z_score_gizi);
        if (giziKey === "unknown") {
          giziKey = ZScoreUtil.normalizeGizi(latestStatistik.status_gizi);
        }
        if (giziKey !== "unknown" && gizi[giziKey] !== undefined) {
          gizi[giziKey] = 1;
        }
      }

      result.push({
        ...item,
        status_berat_terakhir,
        status_tinggi_terakhir,
        status_lingkaran_kepala_terakhir,
        status_gizi_terakhir,
        status_prioritas,
        tahap,
        tone,
        perlu_perhatian,
        berat_badan,
        tinggi_badan,
        lingkar_kepala,
        gizi,
        note: latestStatistik ? latestStatistik.note : null,
        tanggal_ukur_terakhir: latestStatistik ? latestStatistik.date : null,
        nama_ortu:
          item.nama_orang_tua || (item.orangTua ? item.orangTua.nama : null),
      });
    }

    return result;
  }

  async storeWithKaderPosyandu(kader, body) {
    const {
      nama,
      panggilan,
      tanggal_lahir,
      alamat,
      gender,
      image,
      id_orang_tua,
    } = body;

    const anak = await this.db.anak.create({
      data: {
        nama,
        panggilan: panggilan || null,
        tanggal_lahir: new Date(tanggal_lahir),
        alamat: alamat || null,
        gender: gender || null,
        image: image || null,
        id_orang_tua: Number(id_orang_tua),
        id_posyandu: kader.id_posyandu,
        id_desa: kader.id_desa,
        status: true,
      },
    });

    return anak;
  }

  async storeWithKaderPosyanduExcel(kader, filePath) {
    try {
      const workbook = xlsx.readFile(filePath);
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const data = xlsx.utils.sheet_to_json(sheet, { header: 1 });

      if (!data || data.length === 0) {
        throw this.error.badRequest("File kosong atau tidak sesuai format.");
      }

      for (const row of data) {
        if (!row || row[0] === "No" || !row[0]) continue;

        const parentName = row[6];
        const parentUser = await this.db.user.findFirst({
          where: { nama: String(parentName).trim() },
        });

        if (!parentUser) continue;

        let gender = "";
        const rawGender = String(row[5] || "")
          .toLowerCase()
          .trim();
        if (rawGender === "l" || rawGender === "laki-laki") {
          gender = "LAKI_LAKI";
        } else if (rawGender === "p" || rawGender === "perempuan") {
          gender = "PEREMPUAN";
        }

        const birthDate = new Date(row[3]);
        const statDate = new Date(row[7]);

        if (isNaN(birthDate.getTime()) || isNaN(statDate.getTime())) {
          continue;
        }

        const beratVal = Number(row[8]);
        const tinggiVal = Number(row[9]);
        const lilaVal = row[10] != null && row[10] !== "" ? Number(row[10]) : null;

        const zScores = ZScoreUtil.computeAllZScores({
          berat: beratVal,
          tinggi: tinggiVal,
          lingkarKepala: lilaVal,
          gender,
          tanggalLahir: birthDate,
          tanggalPengukuran: statDate,
        });

        await this.db.$transaction(async (tx) => {
          const anak = await tx.anak.create({
            data: {
              nama: String(row[1] || "").trim(),
              panggilan: row[2] ? String(row[2]).trim() : null,
              tanggal_lahir: birthDate,
              alamat: row[4] ? String(row[4]).trim() : null,
              gender: gender || null,
              id_orang_tua: parentUser.id,
              id_posyandu: kader.id_posyandu,
              id_desa: kader.id_desa,
              status: true,
            },
          });

          await tx.statistikAnak.create({
            data: {
              id_anak: anak.id,
              date: statDate,
              berat: beratVal,
              tinggi: tinggiVal,
              lingkar_kepala: lilaVal,
              z_score_berat: zScores.zScoreBB,
              z_score_tinggi: zScores.zScoreTB,
              z_score_lingkar_kepala: zScores.zScoreLK,
              z_score_gizi: zScores.zScoreGizi,
              status_berat_badan: ZScoreUtil.kategoriBerat(zScores.zScoreBB),
              status_tinggi_badan: ZScoreUtil.kategoriTinggi(zScores.zScoreTB),
              status_lingkar_kepala: ZScoreUtil.kategoriLingkarKepala(
                zScores.zScoreLK,
              ),
              status_gizi: ZScoreUtil.kategoriGizi(zScores.zScoreGizi),
            },
          });
        });
      }

      await fs.remove(filePath).catch(() => {});
      return null;
    } catch (err) {
      await fs.remove(filePath).catch(() => {});
      throw err;
    }
  }

  async getAnakById(id) {
    const anak = await this.db.anak.findUnique({
      where: { id: Number(id) },
      include: {
        desa: true,
        posyandu: true,
        orangTua: true,
      },
    });

    if (!anak) {
      throw this.error.notFound("Data Anak tidak ditemukan");
    }

    return anak;
  }

  async updateAnak(id, body) {
    const anakId = Number(id);
    const existing = await this.db.anak.findUnique({
      where: { id: anakId },
    });

    if (!existing) {
      throw this.error.notFound("Data Anak tidak ditemukan");
    }

    const updateData = {};
    if (body.nama !== undefined) updateData.nama = body.nama;
    if (body.panggilan !== undefined) updateData.panggilan = body.panggilan;
    if (body.tanggal_lahir !== undefined)
      updateData.tanggal_lahir = new Date(body.tanggal_lahir);
    if (body.alamat !== undefined) updateData.alamat = body.alamat;
    if (body.gender !== undefined) updateData.gender = body.gender;
    if (body.image !== undefined) updateData.image = body.image;
    if (body.id_orang_tua !== undefined)
      updateData.id_orang_tua = body.id_orang_tua
        ? Number(body.id_orang_tua)
        : null;
    if (body.id_posyandu !== undefined)
      updateData.id_posyandu = body.id_posyandu
        ? Number(body.id_posyandu)
        : null;
    if (body.id_desa !== undefined)
      updateData.id_desa = body.id_desa ? Number(body.id_desa) : null;
    if (body.status !== undefined) updateData.status = Boolean(body.status);

    const updated = await this.db.anak.update({
      where: { id: anakId },
      data: updateData,
    });

    return updated;
  }

  async deleteAnak(id) {
    const anakId = Number(id);
    const existing = await this.db.anak.findUnique({
      where: { id: anakId },
    });

    if (!existing) {
      throw this.error.notFound("Data Anak tidak ditemukan");
    }

    await this.db.statistikAnak.deleteMany({
      where: { id_anak: anakId },
    });

    await this.db.anak.delete({
      where: { id: anakId },
    });

    return null;
  }

  async getAnakBelumDisetujui(kader) {
    const anakList = await this.db.anak.findMany({
      where: {
        status: false,
        id_posyandu: kader.id_posyandu,
      },
      include: {
        orangTua: true,
        posyandu: true,
        desa: true,
      },
    });

    return anakList;
  }

  async approveAnak(id) {
    const anakId = Number(id);
    const anak = await this.db.anak.findUnique({
      where: { id: anakId },
    });

    if (!anak) {
      throw this.error.notFound("Data anak tidak ditemukan");
    }

    await this.db.anak.update({
      where: { id: anakId },
      data: { status: true },
    });

    return null;
  }

  async approveAllAnak() {
    await this.db.anak.updateMany({
      data: { status: true },
    });

    return null;
  }

  async exportDataAnakCSV2(kader) {
    if (!kader || !kader.id_posyandu) {
      throw this.error.forbidden("User tidak memiliki posyandu");
    }

    const fiveNineMonthsAgo = new Date();
    fiveNineMonthsAgo.setMonth(fiveNineMonthsAgo.getMonth() - 60);

    const anak = await this.db.anak.findMany({
      where: {
        id_posyandu: kader.id_posyandu,
        tanggal_lahir: {
          gt: fiveNineMonthsAgo,
        },
        status: true,
      },
      include: {
        orangTua: true,
        posyandu: true,
        statistik: {
          orderBy: { date: "desc" },
          take: 1,
        },
      },
    });

    if (anak.length === 0) {
      throw this.error.notFound("Data anak tidak tersedia untuk diekspor");
    }

    const posyanduName = anak[0]?.posyandu?.nama || "Posyandu";

    let csv = `Posyandu: ${posyanduName}\n\n`;
    csv +=
      "Nama Anak,Tanggal Lahir,Umur,Jenis Kelamin,Alamat,Nama Orang Tua,Tanggal Ukur Terakhir,Berat (kg),Tinggi (cm),Lingkar Kepala (cm),BB/U,TB/U,LK/U,Status Gizi (BB/TB)\n";

    for (const item of anak) {
      const birth = item.tanggal_lahir ? moment(item.tanggal_lahir) : null;
      const ageMonths = birth ? moment().diff(birth, "months") : 0;
      const gender =
        item.gender === "LAKI_LAKI" || item.gender === "Laki-laki"
          ? "Laki-laki"
          : "Perempuan";
      const parentName = item.nama_orang_tua || item.orangTua?.nama || "N/A";
      const birthStr = birth ? birth.format("YYYY-MM-DD") : "N/A";
      const latest = item.statistik?.[0] || null;
      const tglUkur = latest?.date
        ? moment(latest.date).format("YYYY-MM-DD")
        : "-";
      const berat = latest?.berat ?? "-";
      const tinggi = latest?.tinggi ?? "-";
      const lk = latest?.lingkar_kepala ?? "-";
      const bbu =
        (latest
          ? ZScoreUtil.kategoriBerat(latest.z_score_berat) ||
            latest.status_berat_badan
          : null) || "-";
      const tbu =
        (latest
          ? ZScoreUtil.kategoriTinggi(latest.z_score_tinggi) ||
            latest.status_tinggi_badan
          : null) || "-";
      const lku =
        (latest
          ? ZScoreUtil.kategoriLingkarKepala(latest.z_score_lingkar_kepala) ||
            latest.status_lingkar_kepala
          : null) || "-";
      const gizi =
        (latest
          ? ZScoreUtil.kategoriGizi(latest.z_score_gizi) || latest.status_gizi
          : null) || "-";

      csv += `"${item.nama || ""}","${birthStr}","${ageMonths} Bulan","${gender}","${item.alamat || ""}","${parentName}","${tglUkur}","${berat}","${tinggi}","${lk}","${bbu}","${tbu}","${lku}","${gizi}"\n`;
    }

    return csv;
  }

  async getExportCollection(desaId, bulan, tahun, posyanduId) {
    const whereAnak = {};
    if (desaId) {
      whereAnak.id_desa = Number(desaId);
    }

    if (posyanduId && posyanduId !== "all") {
      whereAnak.id_posyandu = Number(posyanduId);
    }

    const anakList = await this.db.anak.findMany({
      where: whereAnak,
      include: {
        orangTua: true,
        posyandu: true,
        statistik: true,
      },
    });

    const collection = [];
    const targetMonth = Number(bulan);
    const targetYear = Number(tahun);

    for (const anak of anakList) {
      for (const stat of anak.statistik) {
        if (!stat.date) continue;
        const d = new Date(stat.date);
        if (
          d.getMonth() + 1 === targetMonth &&
          d.getFullYear() === targetYear
        ) {
          collection.push({
            ...stat,
            anak,
          });
        }
      }
    }

    if (collection.length === 0) {
      throw this.error.notFound("Data Export tidak tersedia");
    }

    return collection;
  }

  generateCSV(collection) {
    let csv =
      "Nama,JK,Tanggal Lahir,Nama Orang Tua,Posyandu,Alamat,Tanggal Pengukuran,Berat,Tinggi,Lingkar Kepala,BB/U,ZS - BB/U,TB/U,ZS - TB/U,LK/U,ZS - LK/U,BB/TB (Status Gizi),ZS - BB/TB\n";

    for (const data of collection) {
      const nama = data.anak?.nama || "N/A";
      const jk = data.anak?.gender || "N/A";
      const tglLahir = data.anak?.tanggal_lahir
        ? moment(data.anak.tanggal_lahir).format("YYYY-MM-DD")
        : "N/A";
      const namaOrtu =
        data.anak?.nama_orang_tua || data.anak?.orangTua?.nama || "N/A";
      const posyandu = data.anak?.posyandu?.nama || "N/A";
      const alamat = data.anak?.posyandu?.alamat || "N/A";
      const tglUkur = data.date
        ? moment(data.date).format("YYYY-MM-DD")
        : "N/A";
      const berat = data.berat ?? "N/A";
      const tinggi = data.tinggi ?? "N/A";
      const lk = data.lingkar_kepala ?? "N/A";
      const bbu =
        ZScoreUtil.kategoriBerat(data.z_score_berat) ||
        data.status_berat_badan ||
        "N/A";
      const zsBbu = data.z_score_berat ?? "N/A";
      const tbu =
        ZScoreUtil.kategoriTinggi(data.z_score_tinggi) ||
        data.status_tinggi_badan ||
        "N/A";
      const zsTbu = data.z_score_tinggi ?? "N/A";
      const lku =
        ZScoreUtil.kategoriLingkarKepala(data.z_score_lingkar_kepala) ||
        data.status_lingkar_kepala ||
        "N/A";
      const zsLku = data.z_score_lingkar_kepala ?? "N/A";
      const gizi =
        ZScoreUtil.kategoriGizi(data.z_score_gizi) || data.status_gizi || "N/A";
      const zsGizi = data.z_score_gizi ?? "N/A";

      csv += `"${nama}","${jk}","${tglLahir}","${namaOrtu}","${posyandu}","${alamat}","${tglUkur}","${berat}","${tinggi}","${lk}","${bbu}","${zsBbu}","${tbu}","${zsTbu}","${lku}","${zsLku}","${gizi}","${zsGizi}"\n`;
    }

    return csv;
  }

  generateXMLSpreadsheet(collection) {
    const columns = [
      "Nama",
      "JK",
      "Tanggal Lahir",
      "Nama Orang Tua",
      "Posyandu",
      "Alamat",
      "Tanggal Pengukuran",
      "Berat",
      "Tinggi",
      "Lingkar Kepala",
      "BB/U",
      "ZS - BB/U",
      "TB/U",
      "ZS - TB/U",
      "LK/U",
      "ZS - LK/U",
      "BB/TB (Status Gizi)",
      "ZS - BB/TB",
    ];

    let output = '<?xml version="1.0" encoding="UTF-8"?>\n';
    output += '<?mso-application progid="Excel.Sheet"?>\n';
    output += '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" ';
    output += 'xmlns:o="urn:schemas-microsoft-com:office:office" ';
    output += 'xmlns:x="urn:schemas-microsoft-com:office:excel" ';
    output += 'xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet" ';
    output += 'xmlns:html="http://www.w3.org/TR/REC-html40">\n';
    output += '<Worksheet ss:Name="Data Anak">\n';
    output += "<Table>\n";

    output += "<Row>\n";
    for (const col of columns) {
      output += `<Cell><Data ss:Type="String">${col}</Data></Cell>\n`;
    }
    output += "</Row>\n";

    for (const data of collection) {
      const nama = data.anak?.nama || "N/A";
      const jk = data.anak?.gender || "N/A";
      const tglLahir = data.anak?.tanggal_lahir
        ? moment(data.anak.tanggal_lahir).format("YYYY-MM-DD")
        : "N/A";
      const namaOrtu =
        data.anak?.nama_orang_tua || data.anak?.orangTua?.nama || "N/A";
      const posyandu = data.anak?.posyandu?.nama || "N/A";
      const alamat = data.anak?.posyandu?.alamat || "N/A";
      const tglUkur = data.date
        ? moment(data.date).format("YYYY-MM-DD")
        : "N/A";
      const berat = data.berat ?? "N/A";
      const tinggi = data.tinggi ?? "N/A";
      const lk = data.lingkar_kepala ?? "N/A";
      const bbu =
        ZScoreUtil.kategoriBerat(data.z_score_berat) ||
        data.status_berat_badan ||
        "N/A";
      const zsBbu = data.z_score_berat ?? "N/A";
      const tbu =
        ZScoreUtil.kategoriTinggi(data.z_score_tinggi) ||
        data.status_tinggi_badan ||
        "N/A";
      const zsTbu = data.z_score_tinggi ?? "N/A";
      const lku =
        ZScoreUtil.kategoriLingkarKepala(data.z_score_lingkar_kepala) ||
        data.status_lingkar_kepala ||
        "N/A";
      const zsLku = data.z_score_lingkar_kepala ?? "N/A";
      const gizi =
        ZScoreUtil.kategoriGizi(data.z_score_gizi) || data.status_gizi || "N/A";
      const zsGizi = data.z_score_gizi ?? "N/A";

      const vals = [
        nama,
        jk,
        tglLahir,
        namaOrtu,
        posyandu,
        alamat,
        tglUkur,
        berat,
        tinggi,
        lk,
        bbu,
        zsBbu,
        tbu,
        zsTbu,
        lku,
        zsLku,
        gizi,
        zsGizi,
      ];

      output += "<Row>\n";
      for (const val of vals) {
        output += `<Cell><Data ss:Type="String">${String(val).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</Data></Cell>\n`;
      }
      output += "</Row>\n";
    }

    output += "</Table>\n";
    output += "</Worksheet>\n";
    output += "</Workbook>\n";

    return output;
  }
}

export default new AnakService();
