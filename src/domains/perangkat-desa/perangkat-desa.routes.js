import PerangkatDesaController from "./perangkat-desa.controller.js";
import BaseRoutes from "../../common/base_classes/base-routes.js";
import {
  createPerangkatDesaSchema,
  updatePerangkatDesaSchema,
} from "./perangkat-desa.schema.js";

class PerangkatDesaRoutes extends BaseRoutes {
  constructor() {
    super("/perangkat-desa", PerangkatDesaController);
  }

  routes() {
    this.register({
      method: "get",
      path: "/",
      auth: true,
      roles: [this.roles.Desa, this.roles.Admin, this.roles.SuperAdmin],
      summary: "Get All Akun Perangkat Desa",
      handler: this.controller.index,
    });

    this.register({
      method: "get",
      path: "/:id",
      auth: true,
      roles: [this.roles.Desa, this.roles.Admin, this.roles.SuperAdmin],
      summary: "Get Akun Perangkat Desa By ID",
      handler: this.controller.show,
    });

    this.register({
      method: "post",
      path: "/",
      auth: true,
      roles: [this.roles.Desa, this.roles.Admin, this.roles.SuperAdmin],
      schema: createPerangkatDesaSchema,
      summary: "Create Akun Perangkat Desa",
      handler: this.controller.store,
    });

    this.register({
      method: "put",
      path: "/:id",
      auth: true,
      roles: [this.roles.Desa, this.roles.Admin, this.roles.SuperAdmin],
      schema: updatePerangkatDesaSchema,
      summary: "Update Akun Perangkat Desa (PUT)",
      handler: this.controller.update,
    });

    this.register({
      method: "patch",
      path: "/:id",
      auth: true,
      roles: [this.roles.Desa, this.roles.Admin, this.roles.SuperAdmin],
      schema: updatePerangkatDesaSchema,
      summary: "Update Akun Perangkat Desa (PATCH)",
      handler: this.controller.update,
    });

    this.register({
      method: "delete",
      path: "/:id",
      auth: true,
      roles: [this.roles.Desa, this.roles.Admin, this.roles.SuperAdmin],
      summary: "Delete Akun Perangkat Desa",
      handler: this.controller.destroy,
    });
  }
}

export default new PerangkatDesaRoutes().router;
