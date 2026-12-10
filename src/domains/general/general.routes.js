import BaseRoutes from "../../common/base_classes/base-routes.js";
import AuthController from "../auth/auth.controller.js";
import UploadController from "../upload/upload.controller.js";
import AiController from "../ai/ai.controller.js";
import ReminderController from "../reminder/reminder.controller.js";
import AnakController from "../anak/anak.controller.js";
import DesaController from "../desa/desa.controller.js";
import PostController from "../post/post.controller.js";
import { updateProfileSchema } from "../auth/auth.schema.js";
import { uploadImage } from "../../utils/image.util.js";

class GeneralRoutes extends BaseRoutes {
  constructor() {
    super("", null);
  }

  routes() {
    // Current authenticated user
    this.register({
      method: "get",
      path: "/user",
      auth: true,
      summary: "Get Authenticated User",
      handler: AuthController.currentUser.bind(AuthController),
    });

    // Test endpoint
    this.register({
      method: "get",
      path: "/test",
      auth: true,
      summary: "Test Endpoint",
      handler: AuthController.testAuth.bind(AuthController),
    });

    // Profile endpoints
    this.register({
      method: "get",
      path: "/profile",
      auth: true,
      summary: "Get Current Profile",
      handler: AuthController.getProfile.bind(AuthController),
    });

    this.register({
      method: "put",
      path: "/profile",
      auth: true,
      schema: updateProfileSchema,
      summary: "Update Current Profile",
      handler: AuthController.updateProfile.bind(AuthController),
    });

    // Upload image endpoints
    this.register({
      method: "post",
      path: "/upload-image",
      auth: true,
      middlewares: [uploadImage.single("file")],
      summary: "Upload Image",
      handler: UploadController.store.bind(UploadController),
    });

    this.register({
      method: "get",
      path: "/image/:fileName",
      auth: true,
      summary: "Get Uploaded Image",
      handler: UploadController.show.bind(UploadController),
    });

    // AI article search
    this.register({
      method: "get",
      path: "/cari-artikel",
      auth: true,
      summary: "Search Articles using AI / Google Search",
      handler: AiController.searchArticle.bind(AiController),
    });

    // Reminder all
    this.register({
      method: "get",
      path: "/reminderall",
      auth: true,
      summary: "Get All Reminders",
      handler: ReminderController.indexAll.bind(ReminderController),
    });

    // Export and approve all anak
    this.register({
      method: "get",
      path: "/export-data-anak-csv",
      summary: "Export Data Anak CSV by Desa/Month/Year",
      auth: true,
      roles: [this.roles.ADMIN, this.roles.KADER_POSYANDU, this.roles.DESA],
      handler: AnakController.exportDataAnakCSV.bind(AnakController),
    });

    this.register({
      method: "get",
      path: "/export-data-anak-xls",
      summary: "Export Data Anak XLSX by Desa/Month/Year",
      auth: true,
      roles: [this.roles.ADMIN, this.roles.KADER_POSYANDU, this.roles.DESA],
      handler: AnakController.exportDataAnakXLS.bind(AnakController),
    });

    this.register({
      method: "get",
      path: "/export-data-anak-xlsx",
      summary: "Export Data Anak XLSX by Desa/Month/Year",
      auth: true,
      roles: [this.roles.ADMIN, this.roles.KADER_POSYANDU, this.roles.DESA],
      handler: AnakController.exportDataAnakXLS.bind(AnakController),
    });

    this.register({
      method: "get",
      path: "/approve-all-anak",
      summary: "Approve All Children",
      auth: true,
      roles: [this.roles.ADMIN, this.roles.KADER_POSYANDU, this.roles.DESA],
      handler: AnakController.approveAllAnak.bind(AnakController),
    });

    // Statistik gizi desa
    this.register({
      method: "get",
      path: "/statistik-gizi/:id",
      summary: "Get Statistik Gizi Desa",
      auth: true,
      roles: [this.roles.ADMIN, this.roles.DESA],
      handler: DesaController.getStatistikDesa.bind(DesaController),
    });

    // Maintenance utility routes
    this.register({
      method: "get",
      path: "/ganti",
      auth: true,
      summary: "Fix Obesity Status in Database",
      roles: [this.roles.ADMIN],
      handler: PostController.changeobesitas.bind(PostController),
    });

    this.register({
      method: "get",
      path: "/gantiLK",
      auth: true,
      summary: "Fix Head Circumference Status in Database",
      roles: [this.roles.ADMIN],
      handler: PostController.changestatusLK.bind(PostController),
    });
  }
}

export default new GeneralRoutes().router;
