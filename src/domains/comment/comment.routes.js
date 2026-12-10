import PostController from "../post/post.controller.js";
import BaseRoutes from "../../common/base_classes/base-routes.js";
import { createCommentSchema } from "../post/post.schema.js";

class CommentRoutes extends BaseRoutes {
  constructor() {
    super("/comment", PostController);
  }

  routes() {
    this.register({
      method: "get",
      path: "/",
      auth: true,
      summary: "Get All Comments",
      handler: this.controller.indexComment,
    });

    this.register({
      method: "post",
      path: "/",
      auth: true,
      schema: createCommentSchema,
      summary: "Create Comment",
      handler: this.controller.storeComment,
    });

    this.register({
      method: "get",
      path: "/:id",
      auth: true,
      summary: "Get Comment By ID",
      handler: this.controller.showComment,
    });

    this.register({
      method: "delete",
      path: "/:id",
      auth: true,
      summary: "Delete Comment By ID",
      handler: this.controller.destroyComment,
    });
  }
}

export default new CommentRoutes().router;
