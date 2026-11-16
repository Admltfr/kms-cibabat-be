import DesaController from "./desa.controller.js";
import BaseRoutes from "../../common/base_classes/base-routes.js";
import { createDesaSchema } from "./desa.schema.js";

class DesaRoutes extends BaseRoutes {
  constructor() {
    super("/desa", DesaController);
  }

  routes() {
    this.register({
      method: "get",
      path: "/",
      summary: "Get All Desa",
      handler: this.controller.index,
    });

    this.register({
      method: "post",
      path: "/",
      schema: createDesaSchema,
      summary: "Create Desa and Account",
      handler: this.controller.store,
    });

    this.register({
      method: "delete",
      path: "/:id",
      summary: "Delete Desa",
      handler: this.controller.destroy,
    });

    this.register({
      method: "get",
      path: "/statistik-gizi/:id",
      summary: "Get Statistik Gizi Desa",
      handler: this.controller.getStatistikDesa,
    });
  }
}

export default new DesaRoutes().router;
