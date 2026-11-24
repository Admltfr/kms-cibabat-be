import BaseRoutes from "../../common/base_classes/base-routes.js";
import AnakController from "../anak/anak.controller.js";
import StatistikController from "../statistik/statistik.controller.js";
import OrangTuaController from "./orang-tua.controller.js";
import { updateOrangTuaSchema } from "./orang-tua.schema.js";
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
    super("/orang-tua", OrangTuaController);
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

    // Orang Tua CRUD routes
    this.register({
      method: "get",
      path: "/",
      auth: true,
      roles: [
        this.roles.KaderPosyandu,
        this.roles.Desa,
        this.roles.Admin,
        this.roles.SuperAdmin,
      ],
      summary: "Get All Orang Tua",
      handler: this.controller.index,
    });

    this.register({
      method: "get",
      path: "/:id",
      auth: true,
      roles: [
        this.roles.KaderPosyandu,
        this.roles.Desa,
        this.roles.Admin,
        this.roles.SuperAdmin,
        this.roles.OrangTua,
      ],
      summary: "Get Orang Tua By ID",
      handler: this.controller.show,
    });

    this.register({
      method: "put",
      path: "/:id",
      auth: true,
      roles: [
        this.roles.KaderPosyandu,
        this.roles.Desa,
        this.roles.Admin,
        this.roles.SuperAdmin,
        this.roles.OrangTua,
      ],
      schema: updateOrangTuaSchema,
      summary: "Update Orang Tua (PUT)",
      handler: this.controller.update,
    });

    this.register({
      method: "patch",
      path: "/:id",
      auth: true,
      roles: [
        this.roles.KaderPosyandu,
        this.roles.Desa,
        this.roles.Admin,
        this.roles.SuperAdmin,
        this.roles.OrangTua,
      ],
      schema: updateOrangTuaSchema,
      summary: "Update Orang Tua (PATCH)",
      handler: this.controller.update,
    });

    this.register({
      method: "delete",
      path: "/:id",
      auth: true,
      roles: [
        this.roles.KaderPosyandu,
        this.roles.Desa,
        this.roles.Admin,
        this.roles.SuperAdmin,
      ],
      summary: "Delete Orang Tua",
      handler: this.controller.destroy,
    });
  }
}

export default new OrangTuaRoutes().router;
