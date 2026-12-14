import PosyanduController from "./posyandu.controller.js";
import AnakController from "../anak/anak.controller.js";
import StatistikController from "../statistik/statistik.controller.js";
import OrangTuaController from "../orang-tua/orang-tua.controller.js";
import BaseRoutes from "../../common/base_classes/base-routes.js";
import {
  posyanduSchema,
  approveOrangTuaSchema,
  deleteAnakOlderThanFiveYearsSchema,
} from "./posyandu.schema.js";
import { updateOrangTuaSchema } from "../orang-tua/orang-tua.schema.js";
import {
  createAnakByKaderSchema,
  updateAnakSchema,
} from "../anak/anak.schema.js";
import {
  createStatistikSchema,
  updateStatistikSchema,
} from "../statistik/statistik.schema.js";
import { uploadExcel } from "../../utils/image.util.js";

class PosyanduRoutes extends BaseRoutes {
  constructor() {
    super("/posyandu", PosyanduController);
  }

  routes() {
    // 1. Posyandu CRUD
    this.register({
      method: "get",
      path: "/",
      summary: "Get All Posyandu",
      handler: this.controller.index,
    });

    this.register({
      method: "post",
      path: "/",
      auth: true,
      schema: posyanduSchema,
      summary: "Create Posyandu",
      roles: [this.roles.Admin, this.roles.Desa],
      handler: this.controller.store,
    });

    // 2. Kader and Tenaga Kesehatan management
    this.register({
      method: "get",
      path: "/kader-posyandu",
      auth: true,
      summary: "Get All Kader Posyandu",
      roles: [this.roles.Admin, this.roles.Desa, this.roles.KaderPosyandu],
      handler: this.controller.showKaderPosyandu,
    });

    this.register({
      method: "delete",
      path: "/kader-posyandu/:userId",
      auth: true,
      summary: "Delete Kader Posyandu",
      roles: [this.roles.Admin, this.roles.Desa],
      handler: this.controller.deleteKaderPosyandu,
    });

    this.register({
      method: "get",
      path: "/tenaga-kesehatan",
      auth: true,
      summary: "Get All Tenaga Kesehatan",
      roles: [this.roles.Admin, this.roles.Desa, this.roles.KaderPosyandu],
      handler: this.controller.showTenagaKesehatan,
    });

    this.register({
      method: "delete",
      path: "/tenaga-kesehatan/:userId",
      auth: true,
      summary: "Delete Tenaga Kesehatan",
      roles: [this.roles.Admin, this.roles.Desa, this.roles.KaderPosyandu],
      handler: this.controller.deleteTenagaKesehatan,
    });

    // 3. Orang Tua management under Posyandu
    this.register({
      method: "get",
      path: "/orang-tua",
      auth: true,
      summary: "Get Approved Orang Tua for Current Posyandu",
      roles: [this.roles.Admin, this.roles.Desa, this.roles.KaderPosyandu],
      handler: this.controller.getApprovedOrangTua,
    });

    this.register({
      method: "get",
      path: "/orang-tua/list",
      auth: true,
      summary: "Get All Orang Tua for Current Kader's Posyandu",
      roles: [this.roles.Admin, this.roles.Desa, this.roles.KaderPosyandu],
      handler: this.controller.showOrangTuaList,
    });

    this.register({
      method: "post",
      path: "/orang-tua/:id/approve",
      auth: true,
      schema: approveOrangTuaSchema,
      summary: "Approve or Reject Orang Tua",
      roles: [this.roles.Admin, this.roles.Desa, this.roles.KaderPosyandu],
      handler: this.controller.approveOrangTua,
    });

    this.register({
      method: "put",
      path: "/orang-tua/:id",
      auth: true,
      schema: updateOrangTuaSchema,
      summary: "Update Orang Tua under Posyandu (PUT)",
      handler: OrangTuaController.update.bind(OrangTuaController),
    });

    this.register({
      method: "patch",
      path: "/orang-tua/:id",
      auth: true,
      schema: updateOrangTuaSchema,
      summary: "Update Orang Tua under Posyandu (PATCH)",
      handler: OrangTuaController.update.bind(OrangTuaController),
    });

    this.register({
      method: "delete",
      path: "/orang-tua/:id",
      auth: true,
      summary: "Delete Orang Tua under Posyandu",
      handler: OrangTuaController.destroy.bind(OrangTuaController),
    });

    // 4. Data Anak under Posyandu
    this.register({
      method: "get",
      path: "/data-anak",
      auth: true,
      summary: "Get Children for Current Posyandu",
      handler: AnakController.indexWithKaderPosyandu.bind(AnakController),
    });

    this.register({
      method: "post",
      path: "/data-anak",
      auth: true,
      schema: createAnakByKaderSchema,
      summary: "Create Child by Kader",
      handler: AnakController.storeWithKaderPosyandu.bind(AnakController),
    });

    this.register({
      method: "post",
      path: "/data-anak/lebih-5-tahun/delete",
      auth: true,
      roles: [this.roles.Admin, this.roles.Desa, this.roles.KaderPosyandu],
      summary: "Delete Children Older Than Five Years",
      handler: AnakController.deleteAnakOlderThanFiveYears.bind(AnakController),
      schema: deleteAnakOlderThanFiveYearsSchema,
    });

    this.register({
      method: "post",
      path: "/data-anak-excel",
      auth: true,
      middlewares: [uploadExcel.single("file")],
      summary: "Import Children and Statistics from Excel/CSV",
      roles: [this.roles.Admin, this.roles.Desa, this.roles.KaderPosyandu],
      handler: AnakController.storeWithKaderPosyanduExcel.bind(AnakController),
    });

    this.register({
      method: "get",
      path: "/data-anak/export-data-anak-csv",
      auth: true,
      summary: "Export Children in Posyandu to CSV",
      roles: [this.roles.Admin, this.roles.Desa, this.roles.KaderPosyandu],
      handler: AnakController.exportDataAnakCSV2.bind(AnakController),
    });

    this.register({
      method: "get",
      path: "/export-data-anak-csv",
      auth: true,
      summary: "Export Posyandu Measurements CSV by Month/Year",
      roles: [this.roles.Admin, this.roles.Desa, this.roles.KaderPosyandu],
      handler: AnakController.exportDataAnakPosyanduCSV.bind(AnakController),
    });

    this.register({
      method: "get",
      path: "/export-data-anak-xls",
      auth: true,
      summary: "Export Posyandu Measurements XLSX by Month/Year",
      roles: [this.roles.Admin, this.roles.Desa, this.roles.KaderPosyandu],
      handler: AnakController.exportDataAnakPosyanduXLS.bind(AnakController),
    });

    this.register({
      method: "get",
      path: "/export-data-anak-xlsx",
      auth: true,
      summary: "Export Posyandu Measurements XLSX by Month/Year",
      roles: [this.roles.Admin, this.roles.Desa, this.roles.KaderPosyandu],
      handler: AnakController.exportDataAnakPosyanduXLS.bind(AnakController),
    });

    this.register({
      method: "get",
      path: "/data-anak/belum-approve",
      auth: true,
      summary: "Get Unapproved Children in Posyandu",
      roles: [this.roles.Admin, this.roles.Desa, this.roles.KaderPosyandu],
      handler: AnakController.getAnakBelumDisetujui.bind(AnakController),
    });

    this.register({
      method: "get",
      path: "/belum-approve",
      auth: true,
      summary: "Get Unapproved Children in Posyandu",
      roles: [this.roles.Admin, this.roles.Desa, this.roles.KaderPosyandu],
      handler: AnakController.getAnakBelumDisetujui.bind(AnakController),
    });

    this.register({
      method: "put",
      path: "/belum-approve/:id/approve",
      auth: true,
      summary: "Approve Child in Posyandu",
      roles: [this.roles.Admin, this.roles.Desa, this.roles.KaderPosyandu],
      handler: AnakController.approveAnak.bind(AnakController),
    });

    this.register({
      method: "get",
      path: "/data-anak/:id",
      auth: true,
      summary: "Get Child by ID",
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

    this.register({
      method: "delete",
      path: "/data-anak/:id",
      auth: true,
      summary: "Delete Child by ID",
      handler: AnakController.destroy.bind(AnakController),
    });

    // 5. Statistik Anak under Posyandu
    this.register({
      method: "post",
      path: "/statistik-anak",
      auth: true,
      schema: createStatistikSchema,
      summary: "Create Child Statistic by Kader",
      handler: StatistikController.store.bind(StatistikController),
    });

    this.register({
      method: "get",
      path: "/statistik-anak-all",
      auth: true,
      summary: "Get All Statistics Summary by Kader",
      handler: StatistikController.showAllByOrtu.bind(StatistikController),
    });

    this.register({
      method: "get",
      path: "/statistik-anak/:id",
      auth: true,
      summary: "Get Statistics of Child by ID",
      handler: StatistikController.show.bind(StatistikController),
    });

    this.register({
      method: "put",
      path: "/statistik-anak/:id",
      auth: true,
      schema: updateStatistikSchema,
      summary: "Update Child Statistic by ID",
      handler: StatistikController.update.bind(StatistikController),
    });

    this.register({
      method: "delete",
      path: "/statistik-anak/:id",
      auth: true,
      summary: "Delete Child Statistic by ID",
      handler: StatistikController.destroy.bind(StatistikController),
    });

    // 6. Posyandu by ID
    this.register({
      method: "get",
      path: "/:id",
      auth: true,
      summary: "Get Posyandu By ID",
      handler: this.controller.show,
    });

    this.register({
      method: "put",
      path: "/:id",
      auth: true,
      schema: posyanduSchema,
      summary: "Update Posyandu By ID",
      roles: [this.roles.Admin, this.roles.Desa, this.roles.KaderPosyandu],
      handler: this.controller.update,
    });

    this.register({
      method: "delete",
      path: "/:id",
      auth: true,
      summary: "Delete Posyandu By ID",
      roles: [this.roles.Admin, this.roles.Desa, this.roles.KaderPosyandu],
      handler: this.controller.destroy,
    });
  }
}

export default new PosyanduRoutes().router;
