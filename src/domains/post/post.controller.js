import PostService from "./post.service.js";
import BaseController from "../../common/base_classes/base-controller.js";

class PostController extends BaseController {
  constructor() {
    super(PostService);
  }

  index = async (req, res) => {
    const data = await this.service.getAllPosts();
    return this.response.success(res, data, "Data Post");
  };

  store = async (req, res) => {
    await this.service.createPost(req.body);
    return this.response.success(res, [], "Data Post Berhasil Disimpan");
  };

  show = async (req, res) => {
    const data = await this.service.getPostById(req.params.id);
    return this.response.success(res, data, "Data Post");
  };

  update = async (req, res) => {
    const data = await this.service.updatePost(req.params.id, req.body);
    return this.response.success(res, data, "Success Update Data Post");
  };

  destroy = async (req, res) => {
    await this.service.deletePost(req.params.id);
    return this.response.success(res, [], "Success Delete Data Post");
  };

  showByOrangTua = async (req, res) => {
    const data = await this.service.showByOrangTua(req.params.id);
    return this.response.success(res, data, "Data Post");
  };

  showByTenagaKesehatan = async (req, res) => {
    const data = await this.service.showByTenagaKesehatan(req.params.id);
    return this.response.success(res, data, "Data Post");
  };

  changeobesitas = async (req, res) => {
    const data = await this.service.changeobesitas();
    return this.response.success(res, data, "Success Update Obesitas Status");
  };

  changestatusLK = async (req, res) => {
    const data = await this.service.changestatusLK();
    return this.response.success(res, data, "Success Update Lingkar Kepala Status");
  };

  // Comment methods
  indexComment = async (req, res) => {
    const data = await this.service.getAllComments();
    return this.response.success(res, data, "Data Comment");
  };

  storeComment = async (req, res) => {
    const data = await this.service.createComment(req.body);
    return this.response.success(res, data, "Data Berhasil Disimpan");
  };

  showComment = async (req, res) => {
    const data = await this.service.getCommentById(req.params.id);
    return this.response.success(res, data, "Data Comment");
  };

  destroyComment = async (req, res) => {
    await this.service.deleteComment(req.params.id);
    return this.response.success(res, [], "Success Delete Data Comment");
  };
}

export default new PostController();
