import AuthController from "./auth.controller.js";
import BaseRoutes from "../../common/base_classes/base-routes.js";
import {
  loginSchema,
  registerSchema,
  updateProfileSchema,
  updateUserSchema,
  registerDesaSchema,
} from "./auth.schema.js";

class AuthRoutes extends BaseRoutes {
  constructor() {
    super("/auth", AuthController);
  }

  routes() {
    // Testing route
    this.register({
      method: "get",
      path: "/testing",
      summary: "Auth Testing Endpoint",
      handler: this.controller.testing,
    });

    // Current authenticated user
    this.register({
      method: "get",
      path: "/user",
      auth: true,
      summary: "Get Authenticated User",
      handler: this.controller.currentUser,
    });

    // General login (loginbaru)
    this.register({
      method: "post",
      path: "/login",
      schema: loginSchema,
      summary: "Universal Login",
      handler: this.controller.loginbaru,
    });

    // Orang Tua Auth
    this.register({
      method: "post",
      path: "/orang-tua/register",
      schema: registerSchema,
      summary: "Register Orang Tua",
      handler: this.controller.registerOrangTua,
    });

    this.register({
      method: "post",
      path: "/orang-tua/login",
      schema: loginSchema,
      summary: "Login Orang Tua",
      handler: this.controller.loginOrangTua,
    });

    // Posyandu Auth
    this.register({
      method: "post",
      path: "/posyandu/register",
      schema: registerSchema,
      summary: "Register Kader Posyandu",
      auth: true,
      roles: [this.roles.ADMIN],
      handler: this.controller.registerKaderPosyandu,
    });

    this.register({
      method: "post",
      path: "/posyandu/login",
      schema: loginSchema,
      summary: "Login Kader Posyandu",
      handler: this.controller.loginKaderPosyandu,
    });

    // Desa Auth
    this.register({
      method: "post",
      path: "/desa/register",
      schema: registerDesaSchema,
      summary: "Register Desa",
      auth: true,
      roles: [this.roles.ADMIN],
      handler: this.controller.registerDesa,
    });

    this.register({
      method: "post",
      path: "/desa/login",
      schema: loginSchema,
      summary: "Login Desa",
      handler: this.controller.loginDesa,
    });

    // Tenaga Kesehatan Auth
    this.register({
      method: "post",
      path: "/tenaga-kesehatan/register",
      auth: true,
      roles: [this.roles.ADMIN],
      schema: registerSchema,
      summary: "Register Tenaga Kesehatan",
      handler: this.controller.registerTenagaKesehatan,
    });

    this.register({
      method: "post",
      path: "/tenaga-kesehatan/login",
      schema: loginSchema,
      summary: "Login Tenaga Kesehatan",
      auth: true,
      roles: [this.roles.ADMIN],
      handler: this.controller.loginTenagaKesehatan,
    });

    // Admin Auth
    this.register({
      method: "post",
      path: "/admin/register",
      schema: registerSchema,
      summary: "Register Admin",
      auth: true,
      roles: [this.roles.ADMIN],
      handler: this.controller.registerAdmin,
    });

    this.register({
      method: "post",
      path: "/admin/login",
      schema: loginSchema,
      summary: "Login Admin",
      handler: this.controller.loginAdmin,
    });

    // User management endpoints under auth
    this.register({
      method: "put",
      path: "/users/:id",
      auth: true,
      schema: updateUserSchema,
      summary: "Update User",
      handler: this.controller.updateUser,
    });

    this.register({
      method: "delete",
      path: "/users/:id",
      auth: true,
      summary: "Delete User",
      handler: this.controller.deleteUser,
    });
  }
}

export default new AuthRoutes().router;
