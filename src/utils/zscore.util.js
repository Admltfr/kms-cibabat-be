import { readFileSync } from "fs";
import moment from "moment-timezone";

function loadJson(filename) {
  const fileUrl = new URL(`../database/z-score/${filename}`, import.meta.url);
  const raw = readFileSync(fileUrl, "utf8").replace(/^\uFEFF/, "");
  return JSON.parse(raw);
}

const bbPria = loadJson("ZScoreBeratBadanLakiLaki.json");
const bbPerempuan = loadJson("ZScoreBeratBadanPerempuan.json");
const tbPria = loadJson("ZScorePanjangBadanLakiLaki.json");
const tbPerempuan = loadJson("ZScorePanjangBadanPerempuan.json");
const lkPria = loadJson("ZScoreLingkarKepalaLakiLaki.json");
const lkPerempuan = loadJson("ZScoreLingkarKepalaPerempuan.json");
const bbtbPria24 = loadJson("ZScoreBeratTinggiBadanLakiLaki24.json");
const bbtbPria60 = loadJson("ZScoreBeratTinggiBadanLakiLaki60.json");
const bbtbPerempuan24 = loadJson("ZScoreBeratTinggiBadanPerempuan24.json");
const bbtbPerempuan60 = loadJson("ZScoreBeratTinggiBadanPerempuan60.json");

export const BBU = {
  SANGAT_KURANG: "sangat_kurus",
  KURANG: "kurus",
  NORMAL: "normal",
  LEBIH: "gemuk",
  UNKNOWN: "unknown",
};

export const TBU = {
  SANGAT_PENDEK: "sangat_pendek",
  PENDEK: "pendek",
  NORMAL: "normal",
  TINGGI: "tinggi",
  UNKNOWN: "unknown",
};

export const LKU = {
  MIKROSEFALI: "mikrosefali",
  NORMAL: "normal",
  MAKROSEFALI: "makrosefali",
  UNKNOWN: "unknown",
};

export const BBTB = {
  GIZI_BURUK: "gizi_buruk",
  GIZI_KURANG: "gizi_kurang",
  GIZI_BAIK: "gizi_baik",
  BERISIKO_LEBIH: "berisiko_gizi_lebih",
  GIZI_LEBIH: "gizi_lebih",
  OBESITAS: "obesitas",
  UNKNOWN: "unknown",
};

export const BBTB_ORDER = [
  BBTB.GIZI_BURUK,
  BBTB.GIZI_KURANG,
  BBTB.GIZI_BAIK,
  BBTB.BERISIKO_LEBIH,
  BBTB.GIZI_LEBIH,
  BBTB.OBESITAS,
];

const BOBOT_NORMAL = 13;

export const BOBOT_STATUS = {
  gizi: {
    [BBTB.GIZI_BURUK]: 1,
    [BBTB.OBESITAS]: 4,
    [BBTB.GIZI_KURANG]: 6,
    [BBTB.GIZI_LEBIH]: 9,
    [BBTB.BERISIKO_LEBIH]: 11,
    [BBTB.GIZI_BAIK]: BOBOT_NORMAL,
  },
  lku: {
    [LKU.MIKROSEFALI]: 2,
    [LKU.MAKROSEFALI]: 3,
    [LKU.NORMAL]: BOBOT_NORMAL,
  },
  tbu: {
    [TBU.SANGAT_PENDEK]: 5,
    [TBU.PENDEK]: 8,
    [TBU.TINGGI]: 12,
    [TBU.NORMAL]: BOBOT_NORMAL,
  },
  bbu: {
    [BBU.SANGAT_KURANG]: 7,
    [BBU.KURANG]: 10,
    [BBU.LEBIH]: 11,
    [BBU.NORMAL]: BOBOT_NORMAL,
  },
};

export const TAHAP = {
  DARURAT: "darurat",
  INTERVENSI: "intervensi",
  WASPADA: "waspada",
  NORMAL: "normal",
};

const URUTAN_INDIKATOR = ["gizi", "lku", "tbu", "bbu"];

function isZ(z) {
  if (z == null || z === "") return false;
  return Number.isFinite(Number(z));
}

function isMale(gender) {
  if (!gender) return false;
  const g = String(gender).toUpperCase().trim();
  return g === "LAKI_LAKI" || g === "LAKI-LAKI" || g === "L";
}

function monthDiff(start, end) {
  return moment(end)
    .startOf("day")
    .diff(moment(start).startOf("day"), "months");
}

function zFromReference(value, ref) {
  if (value == null || !Number.isFinite(Number(value)) || !ref) return null;
  const num = Number(value);

  const cuts = [
    [parseFloat(ref.SD3neg), -3],
    [parseFloat(ref.SD2neg), -2],
    [parseFloat(ref.SD1neg), -1],
    [parseFloat(ref.median), 0],
    [parseFloat(ref.SD1pos), 1],
    [parseFloat(ref.SD2pos), 2],
    [parseFloat(ref.SD3pos), 3],
  ];

  if (num <= cuts[0][0]) {
    const width = cuts[1][0] - cuts[0][0];
    return -3 + (num - cuts[0][0]) / width;
  }
  if (num >= cuts[6][0]) {
    const width = cuts[6][0] - cuts[5][0];
    return 3 + (num - cuts[6][0]) / width;
  }
  for (let i = 0; i < cuts.length - 1; i++) {
    const [lo, zLo] = cuts[i];
    const [hi, zHi] = cuts[i + 1];
    if (num >= lo && num <= hi) {
      return zLo + ((num - lo) / (hi - lo)) * (zHi - zLo);
    }
  }
  return null;
}

function findByBulan(dataset, umurBulan) {
  return dataset.find((d) => d.bulan === String(umurBulan));
}

function roundPbToHalfStep(tinggi) {
  return Math.round(Number(tinggi) * 2) / 2;
}

function findByPb(dataset, pb) {
  return dataset.find((d) => parseFloat(d.pb) === pb);
}

class ZScoreUtil {
  static roundPbToHalfStep(tinggi) {
    return roundPbToHalfStep(tinggi);
  }

  static computeZScoreBB({ berat, gender, tanggalLahir, tanggalPengukuran }) {
    if (berat == null || !tanggalLahir || !tanggalPengukuran) return null;
    const umur = monthDiff(tanggalLahir, tanggalPengukuran);
    const dataset = isMale(gender) ? bbPria : bbPerempuan;
    return zFromReference(berat, findByBulan(dataset, umur));
  }

  static computeZScoreTB({ tinggi, gender, tanggalLahir, tanggalPengukuran }) {
    if (tinggi == null || !tanggalLahir || !tanggalPengukuran) return null;
    const umur = monthDiff(tanggalLahir, tanggalPengukuran);
    const dataset = isMale(gender) ? tbPria : tbPerempuan;
    return zFromReference(tinggi, findByBulan(dataset, umur));
  }

  static computeZScoreLK({
    lingkarKepala,
    gender,
    tanggalLahir,
    tanggalPengukuran,
  }) {
    if (lingkarKepala == null || !tanggalLahir || !tanggalPengukuran)
      return null;
    const umur = monthDiff(tanggalLahir, tanggalPengukuran);
    const dataset = isMale(gender) ? lkPria : lkPerempuan;
    return zFromReference(lingkarKepala, findByBulan(dataset, umur));
  }

  static computeZScoreGizi({
    berat,
    tinggi,
    gender,
    tanggalLahir,
    tanggalPengukuran,
  }) {
    if (
      berat == null ||
      tinggi == null ||
      !tanggalLahir ||
      !tanggalPengukuran
    ) {
      return null;
    }
    const umur = monthDiff(tanggalLahir, tanggalPengukuran);
    if (umur < 0 || umur > 60) return null;
    const pb = roundPbToHalfStep(tinggi);

    let dataset;
    if (isMale(gender)) {
      dataset = umur < 24 ? bbtbPria24 : bbtbPria60;
    } else {
      dataset = umur < 24 ? bbtbPerempuan24 : bbtbPerempuan60;
    }
    return zFromReference(berat, findByPb(dataset, pb));
  }

  static computeAllZScores(input) {
    return {
      zScoreBB: this.computeZScoreBB(input),
      zScoreTB: this.computeZScoreTB(input),
      zScoreLK: this.computeZScoreLK(input),
      zScoreGizi: this.computeZScoreGizi(input),
    };
  }

  static kategoriBerat(zscore) {
    if (!isZ(zscore)) return null;
    const z = Number(zscore);
    if (z > 1) return "Gemuk";
    if (z >= -2 && z <= 1) return "Normal";
    if (z >= -3 && z < -2) return "Kurus";
    return "Sangat Kurus";
  }

  static kategoriTinggi(zscore) {
    if (!isZ(zscore)) return null;
    const z = Number(zscore);
    if (z < -3) return "Sangat Pendek";
    if (z < -2) return "Pendek";
    if (z <= 3) return "Normal";
    return "Tinggi";
  }

  static kategoriLingkarKepala(zscore) {
    if (!isZ(zscore)) return null;
    const z = Number(zscore);
    if (z < -2) return "Mikrosefali";
    if (z <= 2) return "Normal";
    return "Makrosefali";
  }

  static kategoriGizi(zscore) {
    if (!isZ(zscore)) return null;
    const z = Number(zscore);
    if (z < -3) return "Gizi Buruk";
    if (z < -2) return "Gizi Kurang";
    if (z <= 1) return "Gizi Baik";
    if (z <= 2) return "Berisiko Gizi Lebih";
    if (z <= 3) return "Gizi Lebih";
    return "Obesitas";
  }

  static classifyBBU(zscore) {
    if (!isZ(zscore)) return BBU.UNKNOWN;
    const z = Number(zscore);
    if (z > 1) return BBU.LEBIH;
    if (z >= -2 && z <= 1) return BBU.NORMAL;
    if (z >= -3 && z < -2) return BBU.KURANG;
    return BBU.SANGAT_KURANG;
  }

  static classifyTBU(zscore) {
    if (!isZ(zscore)) return TBU.UNKNOWN;
    const z = Number(zscore);
    if (z < -3) return TBU.SANGAT_PENDEK;
    if (z < -2) return TBU.PENDEK;
    if (z <= 3) return TBU.NORMAL;
    return TBU.TINGGI;
  }

  static classifyLKU(zscore) {
    if (!isZ(zscore)) return LKU.UNKNOWN;
    const z = Number(zscore);
    if (z < -2) return LKU.MIKROSEFALI;
    if (z <= 2) return LKU.NORMAL;
    return LKU.MAKROSEFALI;
  }

  static classifyBBTB(zscore) {
    if (!isZ(zscore)) return BBTB.UNKNOWN;
    const z = Number(zscore);
    if (z < -3) return BBTB.GIZI_BURUK;
    if (z < -2) return BBTB.GIZI_KURANG;
    if (z <= 1) return BBTB.GIZI_BAIK;
    if (z <= 2) return BBTB.BERISIKO_LEBIH;
    if (z <= 3) return BBTB.GIZI_LEBIH;
    return BBTB.OBESITAS;
  }

  static normalizeBBU(s) {
    if (!s) return BBU.UNKNOWN;
    const map = {
      "Sangat Kurus": BBU.SANGAT_KURANG,
      Kurus: BBU.KURANG,
      Normal: BBU.NORMAL,
      Gemuk: BBU.LEBIH,
    };
    return map[s] ?? BBU.UNKNOWN;
  }

  static normalizeTBU(s) {
    if (!s) return TBU.UNKNOWN;
    const map = {
      "Sangat Pendek": TBU.SANGAT_PENDEK,
      Pendek: TBU.PENDEK,
      Normal: TBU.NORMAL,
      Tinggi: TBU.TINGGI,
    };
    return map[s] ?? TBU.UNKNOWN;
  }

  static normalizeLKU(s) {
    if (!s) return LKU.UNKNOWN;
    const map = {
      Mikrosefali: LKU.MIKROSEFALI,
      Normal: LKU.NORMAL,
      Makrosefali: LKU.MAKROSEFALI,
    };
    return map[s] ?? LKU.UNKNOWN;
  }

  static normalizeGizi(s) {
    if (!s) return BBTB.UNKNOWN;
    const map = {
      "Gizi Buruk": BBTB.GIZI_BURUK,
      "Gizi Kurang": BBTB.GIZI_KURANG,
      "Gizi Baik": BBTB.GIZI_BAIK,
      "Berisiko Gizi Lebih": BBTB.BERISIKO_LEBIH,
      "Beresiko Gizi Lebih": BBTB.BERISIKO_LEBIH,
      "Gizi Lebih": BBTB.GIZI_LEBIH,
      Obesitas: BBTB.OBESITAS,
    };
    return map[s] ?? BBTB.UNKNOWN;
  }

  static tahapFromBobot(bobot) {
    if (bobot == null) return null;
    if (bobot <= 4) return TAHAP.DARURAT;
    if (bobot <= 9) return TAHAP.INTERVENSI;
    if (bobot <= 12) return TAHAP.WASPADA;
    return TAHAP.NORMAL;
  }

  static toneFromBobot(bobot) {
    if (bobot == null) return "unknown";
    if (bobot <= 9) return "danger";
    if (bobot <= 12) return "warning";
    return "normal";
  }

  static pilihStatusPrioritas(kategori) {
    let terpilih = null;
    for (const key of URUTAN_INDIKATOR) {
      const status = kategori[key];
      const bobot = BOBOT_STATUS[key]?.[status];
      if (bobot == null) continue;
      if (!terpilih || bobot < terpilih.bobot) {
        terpilih = { type: key, status, bobot };
      }
    }
    return terpilih ?? { type: "status", status: "unknown", bobot: null };
  }

  static overallStatus({ zScoreBB, zScoreTB, zScoreLK, zScoreGizi }) {
    return this.pilihStatusPrioritas({
      bbu: this.classifyBBU(zScoreBB),
      tbu: this.classifyTBU(zScoreTB),
      lku: this.classifyLKU(zScoreLK),
      gizi: this.classifyBBTB(zScoreGizi),
    });
  }

  static overallStatusFromStatistik(stat) {
    if (!stat) {
      return { type: "status", status: "unknown", bobot: null };
    }
    const bbu =
      this.classifyBBU(stat.z_score_berat) !== BBU.UNKNOWN
        ? this.classifyBBU(stat.z_score_berat)
        : this.normalizeBBU(stat.status_berat_badan);
    const tbu =
      this.classifyTBU(stat.z_score_tinggi) !== TBU.UNKNOWN
        ? this.classifyTBU(stat.z_score_tinggi)
        : this.normalizeTBU(stat.status_tinggi_badan);
    const lku =
      this.classifyLKU(stat.z_score_lingkar_kepala) !== LKU.UNKNOWN
        ? this.classifyLKU(stat.z_score_lingkar_kepala)
        : this.normalizeLKU(stat.status_lingkar_kepala);
    const gizi =
      this.classifyBBTB(stat.z_score_gizi) !== BBTB.UNKNOWN
        ? this.classifyBBTB(stat.z_score_gizi)
        : this.normalizeGizi(stat.status_gizi);

    return this.pilihStatusPrioritas({ bbu, tbu, lku, gizi });
  }
}

export default ZScoreUtil;
