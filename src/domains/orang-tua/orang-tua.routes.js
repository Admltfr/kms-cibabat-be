import BaseRoutes from "../../common/base_classes/base-routes.js";
import AnakController from "../anak/anak.controller.js";
import StatistikController from "../statistik/statistik.controller.js";
import {
  createAnakByParentSchema,
  updateAnakSchema,
} from "../anak/anak.schema.js";
import {
  createStatistikSchema,
  updateStatistikSchema,
} from "../statistik/statistik.schema.js";

class OrangTuaRoutes extends BaseRoutes {
  constructor() {
    super("/orang-tua", null);
  }

  routes() {
    // Data Anak routes for Orang Tua
    this.register({
      method: "get",
      path: "/data-anak",
      auth: true,
      summary: "Get All Children of Current Parent",
      handler: AnakController.indexWithOrangTua.bind(AnakController),
    });

    this.register({
      method: "post",
      path: "/data-anak",
      auth: true,
      schema: createAnakByParentSchema,
      summary: "Create Child by Parent",
      handler: AnakController.storeWithOrangTua.bind(AnakController),
    });

    this.register({
      method: "get",
      path: "/data-anak/:id",
      auth: true,
      summary: "Get Child Details by ID",
      handler: AnakController.show.bind(AnakController),
    });

    this.register({
      method: "put",
      path: "/data-anak/:id",
      auth: true,
      schema: updateAnakSchema,
      summary: "Update Child by ID",
      handler: AnakController.update.bind(AnakController),
    });

    // Statistik Anak routes for Orang Tua
    this.register({
      method: "post",
      path: "/statistik-anak",
      auth: true,
      schema: createStatistikSchema,
      summary: "Create Child Statistic by Parent",
      handler: StatistikController.store.bind(StatistikController),
    });

    this.register({
      method: "get",
      path: "/statistik-anak-all",
      auth: true,
      summary: "Get All Child Statistics Summary for Parent",
      handler: StatistikController.showAllByOrtu.bind(StatistikController),
    });

    this.register({
      method: "get",
      path: "/statistik-anak/:id",
      auth: true,
      summary: "Get Statistics of Child",
      handler: StatistikController.show.bind(StatistikController),
    });

    this.register({
      method: "put",
      path: "/statistik-anak/:id",
      auth: true,
      schema: updateStatistikSchema,
      summary: "Update Statistic of Child",
      handler: StatistikController.update.bind(StatistikController),
    });
  }
}

export default new OrangTuaRoutes().router;
