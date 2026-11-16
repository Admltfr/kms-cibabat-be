import ArtikelService from "./artikel.service.js";
import BaseController from "../../common/base_classes/base-controller.js";

class ArtikelController extends BaseController {
  constructor() {
    super(ArtikelService);
  }

  index = async (req, res) => {
    const data = await this.service.getAllArtikel();
    return this.response.success(res, data, "Data Artikel");
  };

  store = async (req, res) => {
    const fileName = req.file ? req.file.filename : null;
    await this.service.createArtikel(req.body, fileName);
    return this.response.success(res, [], "Data Berhasil Disimpan");
  };

  show = async (req, res) => {
    const data = await this.service.getArtikelById(req.params.id);
    return this.response.success(res, data, "Data Artikel");
  };

  update = async (req, res) => {
    const fileName = req.file ? req.file.filename : null;
    const data = await this.service.updateArtikel(
      req.params.id,
      req.body,
      fileName,
    );
    return this.response.success(res, data, "Success Update Data Artikel");
  };

  destroy = async (req, res) => {
    await this.service.deleteArtikel(req.params.id);
    return this.response.success(res, [], "Success Delete Data Artikel");
  };

  getImage = async (req, res) => {
    const imageUrl = await this.service.getArtikelImageUrl(req.params.id, req);
    return this.response.success(res, imageUrl, "image_url");
  };
}

export default new ArtikelController();
