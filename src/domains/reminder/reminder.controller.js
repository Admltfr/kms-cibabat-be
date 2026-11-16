import ReminderService from "./reminder.service.js";
import BaseController from "../../common/base_classes/base-controller.js";

class ReminderController extends BaseController {
  constructor() {
    super(ReminderService);
  }

  indexAll = async (req, res) => {
    const data = await this.service.getAllReminders();
    return this.response.success(res, data, "Data Reminder");
  };

  show = async (req, res) => {
    const data = await this.service.getRemindersByDesa(req.user);
    return this.response.success(res, data, "Data Reminder");
  };

  store = async (req, res) => {
    const data = await this.service.createReminder(req.user, req.body);
    return this.response.success(res, data, "Data Berhasil Disimpan");
  };

  update = async (req, res) => {
    const data = await this.service.updateReminder(req.params.id, req.body);
    return this.response.success(res, data, "Success Update Data Reminder");
  };

  destroy = async (req, res) => {
    await this.service.deleteReminder(req.params.id);
    return this.response.success(res, [], "Success Delete Data Reminder");
  };
}

export default new ReminderController();
