class ZScoreUtil {
  static hitungZScoreBerat(berat) {
    const val = Number(berat);
    const z_score_berat = val / 20;
    let status_berat_badan = "Normal";

    if (z_score_berat <= -3) {
      status_berat_badan = "Sangat Kurus";
    } else if (z_score_berat > -3 && z_score_berat <= -2) {
      status_berat_badan = "Kurus";
    } else if (z_score_berat > -2 && z_score_berat <= 2) {
      status_berat_badan = "Normal";
    } else if (z_score_berat > 2) {
      status_berat_badan = "Gemuk";
    }

    return {
      z_score_berat,
      status_berat_badan,
    };
  }

  static hitungZScoreTinggi(tinggi) {
    const val = Number(tinggi);
    const z_score_tinggi = val / 20;
    let status_tinggi_badan = "Normal";

    if (z_score_tinggi <= -3) {
      status_tinggi_badan = "Sangat Pendek";
    } else if (z_score_tinggi > -3 && z_score_tinggi <= -2) {
      status_tinggi_badan = "Pendek";
    } else if (z_score_tinggi > -2 && z_score_tinggi <= 3) {
      status_tinggi_badan = "Normal";
    } else if (z_score_tinggi > 3) {
      status_tinggi_badan = "Tinggi";
    }

    return {
      z_score_tinggi,
      status_tinggi_badan,
    };
  }

  static hitungZScoreLiLA(lila) {
    const val = Number(lila);
    const z_score_lingkar_kepala = val / 20;
    let status_lingkar_kepala = "Normal";

    if (z_score_lingkar_kepala > 2) {
      status_lingkar_kepala = "Makrosefali";
    } else if (z_score_lingkar_kepala > -2 && z_score_lingkar_kepala <= 2) {
      status_lingkar_kepala = "Normal";
    } else if (z_score_lingkar_kepala < -2) {
      status_lingkar_kepala = "Mikrosefali";
    }

    return {
      z_score_lingkar_kepala,
      status_lingkar_kepala,
    };
  }

  static kategoriBerat(zscore) {
    if (zscore === null || zscore === undefined) return null;
    const z = Number(zscore);
    if (z > 2) return "Gemuk";
    if (z > -2 && z <= 2) return "Normal";
    if (z > -3 && z <= -2) return "Kurus";
    if (z <= -3) return "Sangat Kurus";
    return "Normal";
  }

  static kategoriTinggi(zscore) {
    if (zscore === null || zscore === undefined) return null;
    const z = Number(zscore);
    if (z > 3 || z > 2) return "Tinggi";
    if (z > -2 && z <= 2) return "Normal";
    if (z > -3 && z <= -2) return "Pendek";
    if (z <= -3) return "Sangat Pendek";
    return "Normal";
  }

  static kategoriLingkarKepala(zscore) {
    if (zscore === null || zscore === undefined) return null;
    const z = Number(zscore);
    if (z > 2) return "Makrosefali";
    if (z > -2 && z <= 2) return "Normal";
    if (z < -2) return "Mikrosefali";
    return "Normal";
  }

  static kategoriGizi(zscore) {
    if (zscore === null || zscore === undefined) return null;
    const z = Number(zscore);
    if (z > 3) return "Obesitas";
    if (z > 2 && z <= 3) return "Gizi Lebih";
    if (z > 1 && z <= 2) return "Beresiko Gizi Lebih";
    if (z >= -2 && z <= 1) return "Gizi Baik";
    if (z >= -3 && z < -2) return "Gizi Kurang";
    if (z < -3) return "Gizi Buruk";
    return "Gizi Baik";
  }
}

export default ZScoreUtil;
