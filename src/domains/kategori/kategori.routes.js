import KategoriController from "./kategori.controller.js";
import BaseRoutes from "../../common/base_classes/base-routes.js";
import { kategoriSchema } from "./kategori.schema.js";

class KategoriRoutes extends BaseRoutes {
  constructor() {
    super("/kategori", KategoriController);
  }

  routes() {
    this.register({
      method: "get",
      path: "/",
      auth: true,
      summary: "Get All Categories",
      handler: this.controller.index,
    });

    this.register({
      method: "post",
      path: "/",
      auth: true,
      schema: kategoriSchema,
      summary: "Create Category",
      handler: this.controller.store,
    });

    this.register({
      method: "put",
      path: "/:id",
      auth: true,
      schema: kategoriSchema,
      summary: "Update Category By ID",
      handler: this.controller.update,
    });

    this.register({
      method: "delete",
      path: "/:id",
      auth: true,
      summary: "Delete Category By ID",
      handler: this.controller.destroy,
    });
  }
}

export default new KategoriRoutes().router;
