import StatistikController from "./statistik.controller.js";
import BaseRoutes from "../../common/base_classes/base-routes.js";
import {
  createStatistikSchema,
  updateStatistikSchema,
} from "./statistik.schema.js";

class StatistikRoutes extends BaseRoutes {
  constructor() {
    super("/statistik", StatistikController);
  }

  routes() {
    this.register({
      method: "post",
      path: "/",
      auth: true,
      schema: createStatistikSchema,
      summary: "Create Child Statistic",
      handler: this.controller.store,
    });

    this.register({
      method: "get",
      path: "/all-by-ortu",
      auth: true,
      summary: "Get All Statistics Summary By Parent",
      handler: this.controller.showAllByOrtu,
    });

    this.register({
      method: "get",
      path: "/:id",
      auth: true,
      summary: "Get Statistics By Child ID",
      handler: this.controller.show,
    });

    this.register({
      method: "put",
      path: "/:id",
      auth: true,
      schema: updateStatistikSchema,
      summary: "Update Statistic By ID",
      handler: this.controller.update,
    });

    this.register({
      method: "delete",
      path: "/:id",
      auth: true,
      summary: "Delete Statistic By ID",
      handler: this.controller.destroy,
    });
  }
}

export default new StatistikRoutes().router;
