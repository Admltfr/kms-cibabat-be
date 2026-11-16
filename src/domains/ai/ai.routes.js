import AiController from "./ai.controller.js";
import BaseRoutes from "../../common/base_classes/base-routes.js";

class AiRoutes extends BaseRoutes {
  constructor() {
    super("/ai", AiController);
  }

  routes() {
    this.register({
      method: "get",
      path: "/search-article",
      auth: true,
      summary: "Search Article with Google Custom Search",
      handler: this.controller.searchArticle,
    });
  }
}

export default new AiRoutes().router;
