import AnakService from "./anak.service.js";
import BaseController from "../../common/base_classes/base-controller.js";

class AnakController extends BaseController {
  constructor() {
    super(AnakService);
  }

  indexWithOrangTua = async (req, res) => {
    const data = await this.service.indexWithOrangTua(req.user);
    return this.response.success(res, data, "data anak");
  };

  storeWithOrangTua = async (req, res) => {
    await this.service.storeWithOrangTua(req.user, req.body);
    return this.response.success(res, [], "Success");
  };

  indexWithKaderPosyandu = async (req, res) => {
    const data = await this.service.indexWithKaderPosyandu(req.user);
    return this.response.success(res, data, "data anak");
  };

  storeWithKaderPosyandu = async (req, res) => {
    await this.service.storeWithKaderPosyandu(req.user, req.body);
    return this.response.success(res, [], "Success");
  };

  storeWithKaderPosyanduExcel = async (req, res) => {
    if (!req.file) {
      throw this.error.badRequest("File excel harus diunggah");
    }
    await this.service.storeWithKaderPosyanduExcel(req.user, req.file.path);
    return this.response.success(res, [], "Success");
  };

  show = async (req, res) => {
    const data = await this.service.getAnakById(req.params.id);
    return this.response.success(res, data, "Data Anak");
  };

  update = async (req, res) => {
    const data = await this.service.updateAnak(req.params.id, req.body);
    return this.response.success(res, data, "Success Update Data Anak");
  };

  destroy = async (req, res) => {
    await this.service.deleteAnak(req.params.id);
    return this.response.success(res, [], "Success Delete Data Anak");
  };

  getAnakBelumDisetujui = async (req, res) => {
    const data = await this.service.getAnakBelumDisetujui(req.user);
    return this.response.success(res, data, "Daftar anak yang belum disetujui");
  };

  approveAnak = async (req, res) => {
    await this.service.approveAnak(req.params.id);
    return this.response.success(
      res,
      [],
      "Data anak berhasil disetujui (status = true).",
    );
  };

  approveAllAnak = async (req, res) => {
    await this.service.approveAllAnak();
    return this.response.success(
      res,
      [],
      "Semua data anak berhasil disetujui (status = true).",
    );
  };

  exportDataAnakCSV2 = async (req, res) => {
    const csv = await this.service.exportDataAnakCSV2(req.user);
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=data-anak.csv");
    res.setHeader("Pragma", "no-cache");
    res.setHeader(
      "Cache-Control",
      "must-revalidate, post-check=0, pre-check=0",
    );
    res.setHeader("Expires", "0");
    return res.send(csv);
  };

  exportDataAnakCSV = async (req, res) => {
    const { desa, bulan, tahun, id } = req.query;
    if (!desa || !bulan || !tahun) {
      throw this.error.badRequest(
        "Parameter desa, bulan, dan tahun harus diisi",
      );
    }

    const collection = await this.service.getExportCollection(
      desa,
      bulan,
      tahun,
      id,
    );
    const csv = this.service.generateCSV(collection);

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=data-anak.csv");
    res.setHeader("Pragma", "no-cache");
    res.setHeader(
      "Cache-Control",
      "must-revalidate, post-check=0, pre-check=0",
    );
    res.setHeader("Expires", "0");
    return res.send(csv);
  };

  exportDataAnakXLS = async (req, res) => {
    const { desa, bulan, tahun, id } = req.query;
    if (!desa || !bulan || !tahun) {
      throw this.error.badRequest(
        "Parameter desa, bulan, dan tahun harus diisi",
      );
    }

    const collection = await this.service.getExportCollection(
      desa,
      bulan,
      tahun,
      id,
    );
    const buffer = this.service.generateXLSX(collection);

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );
    res.setHeader("Content-Disposition", "attachment; filename=data-anak.xlsx");
    res.setHeader("Pragma", "no-cache");
    res.setHeader(
      "Cache-Control",
      "must-revalidate, post-check=0, pre-check=0",
    );
    res.setHeader("Expires", "0");
    return res.send(buffer);
  };

  exportDataAnakPosyanduCSV = async (req, res) => {
    if (!req.user || !req.user.id_posyandu) {
      throw this.error.forbidden("User tidak memiliki posyandu");
    }
    const { bulan, tahun } = req.query;
    if (!bulan || !tahun) {
      throw this.error.badRequest("Parameter bulan dan tahun harus diisi");
    }

    const collection = await this.service.getExportCollection(
      null,
      bulan,
      tahun,
      req.user.id_posyandu,
    );
    const csv = this.service.generateCSV(collection);

    res.setHeader("Content-Type", "text/csv");
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=data-anak-posyandu.csv",
    );
    res.setHeader("Pragma", "no-cache");
    res.setHeader(
      "Cache-Control",
      "must-revalidate, post-check=0, pre-check=0",
    );
    res.setHeader("Expires", "0");
    return res.send(csv);
  };

  exportDataAnakPosyanduXLS = async (req, res) => {
    if (!req.user || !req.user.id_posyandu) {
      throw this.error.forbidden("User tidak memiliki posyandu");
    }
    const { bulan, tahun } = req.query;
    if (!bulan || !tahun) {
      throw this.error.badRequest("Parameter bulan dan tahun harus diisi");
    }

    const collection = await this.service.getExportCollection(
      null,
      bulan,
      tahun,
      req.user.id_posyandu,
    );
    const buffer = this.service.generateXLSX(collection);

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=data-anak-posyandu.xlsx",
    );
    res.setHeader("Pragma", "no-cache");
    res.setHeader(
      "Cache-Control",
      "must-revalidate, post-check=0, pre-check=0",
    );
    res.setHeader("Expires", "0");
    return res.send(buffer);
  };

  deleteAnakOlderThanFiveYears = async (req, res) => {
    if (req.body?.confirm == false) {
      return this.response.success(
        res,
        { deleted: 0 },
        "Penghapusan dibatalkan. Tidak ada data yang dihapus.",
      );
    }

    if (req.body?.confirm !== true) {
      throw this.error.badRequest("Konfirmasi penghapusan wajib diisi");
    }

    const deletedCount = await this.service.deleteAnakOlderThanFiveYears();

    return this.response.success(
      res,
      { deleted: deletedCount },
      `${deletedCount} data anak berhasil dihapus`,
    );
  };
}

export default new AnakController();
