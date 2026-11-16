import StatistikService from "./statistik.service.js";
import BaseController from "../../common/base_classes/base-controller.js";

class StatistikController extends BaseController {
  constructor() {
    super(StatistikService);
  }

  store = async (req, res) => {
    await this.service.storeStatistik(req.body);
    return this.response.success(res, [], "Success");
  };

  show = async (req, res) => {
    const data = await this.service.getStatistikByAnak(req.params.id);
    return this.response.success(res, data, "list statistik anak");
  };

  showAllByOrtu = async (req, res) => {
    const data = await this.service.showAllByOrtu(req.user);
    return this.response.success(res, data, "list statistik anak");
  };

  update = async (req, res) => {
    await this.service.updateStatistik(req.params.id, req.body);
    return this.response.success(res, [], "Success Update Data Statistik");
  };

  destroy = async (req, res) => {
    await this.service.deleteStatistik(req.params.id);
    return this.response.success(res, [], "Success Delete Data Statistik");
  };
}

export default new StatistikController();
