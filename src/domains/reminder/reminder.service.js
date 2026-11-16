import BaseService from "../../common/base_classes/base-service.js";

class ReminderService extends BaseService {
  constructor() {
    super();
  }

  async getAllReminders() {
    return await this.db.reminder.findMany({
      orderBy: { tanggal_reminder: "desc" },
    });
  }

  async getRemindersByDesa(user) {
    if (!user || !user.id_desa) {
      return [];
    }

    return await this.db.reminder.findMany({
      where: { id_desa: user.id_desa },
      orderBy: { tanggal_reminder: "desc" },
    });
  }

  async createReminder(user, body) {
    const { judul, deskripsi, tanggal_reminder, id_desa } = body;

    const reminder = await this.db.reminder.create({
      data: {
        judul,
        deskripsi,
        tanggal_reminder: new Date(tanggal_reminder),
        id_desa: id_desa ? Number(id_desa) : user.id_desa || null,
      },
    });

    return reminder;
  }

  async updateReminder(id, body) {
    const reminderId = Number(id);
    const existing = await this.db.reminder.findUnique({
      where: { id: reminderId },
    });

    if (!existing) {
      throw this.error.notFound("Data Reminder tidak ditemukan");
    }

    const updateData = {};
    if (body.judul !== undefined) updateData.judul = body.judul;
    if (body.deskripsi !== undefined) updateData.deskripsi = body.deskripsi;
    if (body.tanggal_reminder !== undefined)
      updateData.tanggal_reminder = new Date(body.tanggal_reminder);
    if (body.id_desa !== undefined)
      updateData.id_desa = body.id_desa ? Number(body.id_desa) : null;

    const updated = await this.db.reminder.update({
      where: { id: reminderId },
      data: updateData,
    });

    return updated;
  }

  async deleteReminder(id) {
    const reminderId = Number(id);
    const existing = await this.db.reminder.findUnique({
      where: { id: reminderId },
    });

    if (!existing) {
      throw this.error.notFound("Data Reminder tidak ditemukan");
    }

    await this.db.reminder.delete({
      where: { id: reminderId },
    });

    return null;
  }
}

export default new ReminderService();
