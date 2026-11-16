import AuthService from "./auth.service.js";
import BaseController from "../../common/base_classes/base-controller.js";
import Roles from "../../common/enums/user-roles.enum.js";

class AuthController extends BaseController {
  constructor() {
    super(AuthService);
  }

  loginOrangTua = async (req, res) => {
    const data = await this.service.login(req.body, Roles.OrangTua);
    return this.response.success(res, data, "berhasil login");
  };

  loginKaderPosyandu = async (req, res) => {
    const data = await this.service.login(req.body, Roles.KaderPosyandu);
    return this.response.success(res, data, "berhasil login");
  };

  loginDesa = async (req, res) => {
    const data = await this.service.login(req.body, Roles.Desa);
    return this.response.success(res, data, "berhasil login");
  };

  loginTenagaKesehatan = async (req, res) => {
    const data = await this.service.login(req.body, Roles.TenagaKesehatan);
    return this.response.success(res, data, "berhasil login");
  };

  loginAdmin = async (req, res) => {
    const data = await this.service.login(req.body, Roles.Admin);
    return this.response.success(res, data, "berhasil login");
  };

  loginbaru = async (req, res) => {
    const data = await this.service.login(req.body);
    return this.response.success(res, data, "berhasil login");
  };

  registerOrangTua = async (req, res) => {
    await this.service.register(req.body, Roles.OrangTua);
    return this.response.success(res, [], "registrasi berhasil, silahkan log in");
  };

  registerKaderPosyandu = async (req, res) => {
    await this.service.register(req.body, Roles.KaderPosyandu);
    return this.response.success(res, [], "registrasi berhasil, silahkan log in");
  };

  registerDesa = async (req, res) => {
    await this.service.register(req.body, Roles.Desa);
    return this.response.success(res, [], "registrasi berhasil, silahkan log in");
  };

  registerTenagaKesehatan = async (req, res) => {
    await this.service.register(req.body, Roles.TenagaKesehatan);
    return this.response.success(res, [], "registrasi berhasil, silahkan log in");
  };

  registerAdmin = async (req, res) => {
    await this.service.register(req.body, Roles.Admin);
    return this.response.success(res, [], "registrasi berhasil, silahkan log in");
  };

  updateUser = async (req, res) => {
    await this.service.updateUser(req.params.id, req.body);
    return this.response.success(res, [], "User berhasil diperbarui");
  };

  deleteUser = async (req, res) => {
    await this.service.deleteUser(req.params.id);
    return this.response.success(res, [], "User berhasil dihapus");
  };

  getProfile = async (req, res) => {
    const data = await this.service.getProfile(req.user);
    return this.response.success(res, data, "Profil berhasil diambil");
  };

  updateProfile = async (req, res) => {
    const data = await this.service.updateProfile(req.user, req.body);
    return this.response.success(res, data, "Profil berhasil diperbarui");
  };

  testing = async (req, res) => {
    return this.response.success(res, null, "ok");
  };

  currentUser = async (req, res) => {
    return res.status(200).json(req.user);
  };

  testAuth = async (req, res) => {
    return res.status(200).json(req.user);
  };
}

export default new AuthController();
