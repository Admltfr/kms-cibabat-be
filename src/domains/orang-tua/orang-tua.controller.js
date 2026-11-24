import OrangTuaService from "./orang-tua.service.js";
import BaseController from "../../common/base_classes/base-controller.js";

class OrangTuaController extends BaseController {
  constructor() {
    super(OrangTuaService);
  }

  index = async (req, res) => {
    const data = await this.service.getAllOrangTua(req.user);
    return this.response.success(res, data, "Data orang tua");
  };

  show = async (req, res) => {
    const data = await this.service.getOrangTuaById(req.params.id);
    return this.response.success(res, data, "Detail orang tua");
  };

  update = async (req, res) => {
    const data = await this.service.updateOrangTua(req.params.id, req.body);
    return this.response.success(
      res,
      data,
      "Data orang tua berhasil diperbarui",
    );
  };

  destroy = async (req, res) => {
    await this.service.deleteOrangTua(req.params.id);
    return this.response.success(res, [], "Data orang tua berhasil dihapus");
  };
}

export default new OrangTuaController();
