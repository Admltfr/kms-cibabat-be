import DesaController from "./desa.controller.js";
import BaseRoutes from "../../common/base_classes/base-routes.js";

class DesaRoutes extends BaseRoutes {
  constructor() {
    super("/desa", DesaController);
  }

  routes() {
    this.register({
      method: "get",
      path: "/",
      auth: true,
      summary: "Get Desa (Single Desa Scope)",
      handler: this.controller.index,
    });

    this.register({
      method: "get",
      path: "/statistik-gizi/:id",
      summary: "Get Statistik Gizi Desa",
      auth: true,
      roles: [this.roles.Admin, this.roles.Desa],
      handler: this.controller.getStatistikDesa,
    });
  }
}

export default new DesaRoutes().router;
