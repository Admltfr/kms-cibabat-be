import AiService from "./ai.service.js";
import BaseController from "../../common/base_classes/base-controller.js";

class AiController extends BaseController {
  constructor() {
    super(AiService);
  }

  searchArticle = async (req, res) => {
    const data = await this.service.searchArticle(req.query.q);
    return this.response.success(res, data, "data artikel");
  };
}

export default new AiController();
