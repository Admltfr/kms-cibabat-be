import PostController from "./post.controller.js";
import BaseRoutes from "../../common/base_classes/base-routes.js";
import { createPostSchema, updatePostSchema } from "./post.schema.js";

class PostRoutes extends BaseRoutes {
  constructor() {
    super("/post", PostController);
  }

  routes() {
    this.register({
      method: "get",
      path: "/",
      auth: true,
      summary: "Get All Posts",
      handler: this.controller.index,
    });

    this.register({
      method: "post",
      path: "/",
      auth: true,
      schema: createPostSchema,
      summary: "Create Post",
      handler: this.controller.store,
    });

    this.register({
      method: "get",
      path: "/orang-tua/:id",
      auth: true,
      summary: "Get Posts by Parent ID",
      handler: this.controller.showByOrangTua,
    });

    this.register({
      method: "get",
      path: "/tenaga-kesehatan/:id",
      auth: true,
      summary: "Get Posts by Tenaga Kesehatan ID",
      handler: this.controller.showByTenagaKesehatan,
    });

    this.register({
      method: "get",
      path: "/:id",
      auth: true,
      summary: "Get Post By ID",
      handler: this.controller.show,
    });

    this.register({
      method: "put",
      path: "/:id",
      auth: true,
      schema: updatePostSchema,
      summary: "Update Post By ID",
      handler: this.controller.update,
    });

    this.register({
      method: "delete",
      path: "/:id",
      auth: true,
      summary: "Delete Post By ID",
      handler: this.controller.destroy,
    });
  }
}

export default new PostRoutes().router;
