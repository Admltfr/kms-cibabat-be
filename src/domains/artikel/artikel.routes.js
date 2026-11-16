import ArtikelController from "./artikel.controller.js";
import BaseRoutes from "../../common/base_classes/base-routes.js";
import { uploadImage } from "../../utils/image.util.js";

class ArtikelRoutes extends BaseRoutes {
  constructor() {
    super("/artikel", ArtikelController);
  }

  routes() {
    this.register({
      method: "get",
      path: "/",
      auth: true,
      summary: "Get All Articles",
      handler: this.controller.index,
    });

    this.register({
      method: "post",
      path: "/",
      auth: true,
      middlewares: [uploadImage.single("image")],
      summary: "Create Article",
      handler: this.controller.store,
    });

    this.register({
      method: "get",
      path: "/:id/image",
      auth: true,
      summary: "Get Article Image URL",
      handler: this.controller.getImage,
    });

    this.register({
      method: "get",
      path: "/:id",
      summary: "Get Article By ID",
      handler: this.controller.show,
    });

    this.register({
      method: "post",
      path: "/:id",
      auth: true,
      middlewares: [uploadImage.single("image")],
      summary: "Update Article By ID (POST)",
      handler: this.controller.update,
    });

    this.register({
      method: "put",
      path: "/:id",
      auth: true,
      middlewares: [uploadImage.single("image")],
      summary: "Update Article By ID (PUT)",
      handler: this.controller.update,
    });

    this.register({
      method: "delete",
      path: "/:id",
      auth: true,
      summary: "Delete Article By ID",
      handler: this.controller.destroy,
    });
  }
}

export default new ArtikelRoutes().router;
