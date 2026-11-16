import ReminderController from "./reminder.controller.js";
import BaseRoutes from "../../common/base_classes/base-routes.js";
import { reminderSchema, updateReminderSchema } from "./reminder.schema.js";

class ReminderRoutes extends BaseRoutes {
  constructor() {
    super("/reminder", ReminderController);
  }

  routes() {
    this.register({
      method: "get",
      path: "/",
      auth: true,
      summary: "Get Reminders for User's Desa",
      handler: this.controller.show,
    });

    this.register({
      method: "post",
      path: "/",
      auth: true,
      schema: reminderSchema,
      summary: "Create Reminder",
      handler: this.controller.store,
    });

    this.register({
      method: "put",
      path: "/:id",
      auth: true,
      schema: updateReminderSchema,
      summary: "Update Reminder By ID",
      handler: this.controller.update,
    });

    this.register({
      method: "delete",
      path: "/:id",
      auth: true,
      summary: "Delete Reminder By ID",
      handler: this.controller.destroy,
    });
  }
}

export default new ReminderRoutes().router;
