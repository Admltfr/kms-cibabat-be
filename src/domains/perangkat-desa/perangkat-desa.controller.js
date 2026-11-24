import PerangkatDesaService from "./perangkat-desa.service.js";
import BaseController from "../../common/base_classes/base-controller.js";

class PerangkatDesaController extends BaseController {
  constructor() {
    super(PerangkatDesaService);
  }

  index = async (req, res) => {
    const data = await this.service.getAllPerangkatDesa();
    return this.response.success(res, data, "Data akun perangkat desa");
  };

  show = async (req, res) => {
    const data = await this.service.getPerangkatDesaById(req.params.id);
    return this.response.success(res, data, "Detail akun perangkat desa");
  };

  store = async (req, res) => {
    const data = await this.service.createPerangkatDesa(req.body);
    return this.response.created(
      res,
      data,
      "Akun perangkat desa berhasil dibuat",
    );
  };

  update = async (req, res) => {
    const data = await this.service.updatePerangkatDesa(
      req.params.id,
      req.body,
    );
    return this.response.success(
      res,
      data,
      "Akun perangkat desa berhasil diperbarui",
    );
  };

  destroy = async (req, res) => {
    await this.service.deletePerangkatDesa(req.params.id);
    return this.response.success(
      res,
      [],
      "Akun perangkat desa berhasil dihapus",
    );
  };
}

export default new PerangkatDesaController();
