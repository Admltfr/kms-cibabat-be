import PosyanduService from "./posyandu.service.js";
import BaseController from "../../common/base_classes/base-controller.js";

class PosyanduController extends BaseController {
  constructor() {
    super(PosyanduService);
  }

  index = async (req, res) => {
    const data = await this.service.getAllPosyandu();
    return this.response.success(res, data, "data posyandu");
  };

  store = async (req, res) => {
    const data = await this.service.createPosyandu(req.body);
    return this.response.success(res, data, "success");
  };

  show = async (req, res) => {
    const data = await this.service.getPosyanduById(req.params.id);
    return this.response.success(res, data, "Detail Posyandu");
  };

  update = async (req, res) => {
    const data = await this.service.updatePosyandu(req.params.id, req.body);
    return this.response.success(res, data, "Posyandu berhasil diupdate");
  };

  destroy = async (req, res) => {
    await this.service.deletePosyandu(req.params.id);
    return this.response.success(res, [], "Posyandu berhasil dihapus");
  };

  showKaderPosyandu = async (req, res) => {
    const data = await this.service.getKaderPosyandu();
    return this.response.success(res, data, "Daftar Kader Posyandu");
  };

  deleteKaderPosyandu = async (req, res) => {
    await this.service.deleteKaderPosyandu(req.params.userId);
    return this.response.success(res, [], "Success Delete Kader Posyandu");
  };

  showTenagaKesehatan = async (req, res) => {
    const data = await this.service.getTenagaKesehatan();
    return this.response.success(res, data, "Daftar Tenaga Kesehatan");
  };

  deleteTenagaKesehatan = async (req, res) => {
    await this.service.deleteTenagaKesehatan(req.params.userId);
    return this.response.success(res, [], "Success Delete Tenaga Kesehatan");
  };

  getApprovedOrangTua = async (req, res) => {
    const data = await this.service.getApprovedOrangTua(req.user);
    return this.response.success(res, data, "data orang tua");
  };

  showOrangTuaList = async (req, res) => {
    const data = await this.service.getOrangTuaListByPosyandu(req.user);
    return this.response.success(res, data, "data orang tua");
  };

  approveOrangTua = async (req, res) => {
    const data = await this.service.approveOrangTua(
      req.user,
      req.params.id,
      req.body.status,
    );
    return this.response.success(res, data, "Status orang tua berhasil diperbarui");
  };
}

export default new PosyanduController();
