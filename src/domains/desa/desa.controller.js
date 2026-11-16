import DesaService from "./desa.service.js";
import BaseController from "../../common/base_classes/base-controller.js";

class DesaController extends BaseController {
  constructor() {
    super(DesaService);
  }

  index = async (req, res) => {
    const data = await this.service.getAllDesa();
    return this.response.success(res, data, "data desa");
  };

  store = async (req, res) => {
    const data = await this.service.createDesa(req.body);
    return this.response.success(res, data, "Data desa dan akun berhasil dibuat");
  };

  destroy = async (req, res) => {
    await this.service.deleteDesa(req.params.id);
    return this.response.success(res, [], "Desa berhasil dihapus");
  };

  getStatistikDesa = async (req, res) => {
    const data = await this.service.getStatistikDesa(req.params.id);
    return this.response.success(res, data, "Data Statistik Desa");
  };
}

export default new DesaController();
