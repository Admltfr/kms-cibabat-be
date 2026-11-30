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

export const STATUS = {
  NORMAL: "normal",
  KURANG: "kurang",
  STUNTING: "stunting",
  GIZI_LEBIH: "lebih",
  OBESITAS: "obesitas",
  UNKNOWN: "unknown",
};

export const SEVERITY = {
  [STATUS.STUNTING]: 5,
  [STATUS.OBESITAS]: 4,
  [STATUS.KURANG]: 3,
  [STATUS.GIZI_LEBIH]: 2,
  [STATUS.NORMAL]: 1,
  [STATUS.UNKNOWN]: 0,
};

function isZ(z) {
  return z != null && Number.isFinite(Number(z));
}

function isMale(gender) {
  if (!gender) return false;
  const g = String(gender).toUpperCase().trim();
  return g === "LAKI_LAKI" || g === "LAKI-LAKI" || g === "L";
}

function monthDiff(start, end) {
  return moment(end).diff(moment(start), "months");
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
    if (lingkarKepala == null || !tanggalLahir || !tanggalPengukuran) return null;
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
    if (berat == null || tinggi == null || !tanggalLahir || !tanggalPengukuran) {
      return null;
    }
    const umur = monthDiff(tanggalLahir, tanggalPengukuran);
    if (umur < 0 || umur > 60) return null;
    const pb = roundPbToHalfStep(tinggi);

    let dataset;
    if (isMale(gender)) {
      dataset = umur <= 24 ? bbtbPria24 : bbtbPria60;
    } else {
      dataset = umur <= 24 ? bbtbPerempuan24 : bbtbPerempuan60;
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

  static overallStatus({ zScoreBB, zScoreTB, zScoreGizi }) {
    const candidates = [];

    if (isZ(zScoreTB)) {
      const z = Number(zScoreTB);
      candidates.push(z < -2 ? STATUS.STUNTING : STATUS.NORMAL);
    }
    if (isZ(zScoreGizi)) {
      const z = Number(zScoreGizi);
      if (z > 3) candidates.push(STATUS.OBESITAS);
      else if (z > 2) candidates.push(STATUS.GIZI_LEBIH);
      else if (z < -2) candidates.push(STATUS.KURANG);
      else candidates.push(STATUS.NORMAL);
    }
    if (isZ(zScoreBB)) {
      const z = Number(zScoreBB);
      candidates.push(z < -2 ? STATUS.KURANG : STATUS.NORMAL);
    }

    if (candidates.length === 0) return STATUS.UNKNOWN;

    return candidates.reduce((worst, current) =>
      SEVERITY[current] > SEVERITY[worst] ? current : worst,
    );
  }

  static overallStatusFromStrings({ bbuStr, tbuStr, giziStr }) {
    const candidates = [];

    if (tbuStr) {
      if (tbuStr === "Sangat Pendek" || tbuStr === "Pendek") {
        candidates.push(STATUS.STUNTING);
      } else if (tbuStr === "Normal" || tbuStr === "Tinggi") {
        candidates.push(STATUS.NORMAL);
      }
    }

    if (giziStr) {
      if (giziStr === "Obesitas") candidates.push(STATUS.OBESITAS);
      else if (giziStr === "Gizi Lebih") candidates.push(STATUS.GIZI_LEBIH);
      else if (giziStr === "Gizi Buruk" || giziStr === "Gizi Kurang") {
        candidates.push(STATUS.KURANG);
      } else if (
        giziStr === "Gizi Baik" ||
        giziStr === "Berisiko Gizi Lebih" ||
        giziStr === "Beresiko Gizi Lebih"
      ) {
        candidates.push(STATUS.NORMAL);
      }
    }

    if (bbuStr) {
      if (bbuStr === "Sangat Kurus" || bbuStr === "Kurus") {
        candidates.push(STATUS.KURANG);
      } else if (bbuStr === "Normal" || bbuStr === "Gemuk") {
        candidates.push(STATUS.NORMAL);
      }
    }

    if (candidates.length === 0) return STATUS.UNKNOWN;

    return candidates.reduce((worst, current) =>
      SEVERITY[current] > SEVERITY[worst] ? current : worst,
    );
  }
}

export default ZScoreUtil;
