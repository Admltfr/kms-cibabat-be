import KategoriService from "./kategori.service.js";
import BaseController from "../../common/base_classes/base-controller.js";

class KategoriController extends BaseController {
  constructor() {
    super(KategoriService);
  }

  index = async (req, res) => {
    const data = await this.service.getAllKategori();
    return this.response.success(res, data, "Data Kategori");
  };

  store = async (req, res) => {
    const data = await this.service.createKategori(req.body);
    return this.response.success(res, data, "Success Menambahkan Data");
  };

  update = async (req, res) => {
    const data = await this.service.updateKategori(req.params.id, req.body);
    return this.response.success(res, data, "Success Update Data");
  };

  destroy = async (req, res) => {
    await this.service.deleteKategori(req.params.id);
    return this.response.success(res, [], "Success Delete Data");
  };
}

export default new KategoriController();
