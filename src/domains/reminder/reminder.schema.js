import Joi from "joi";

const reminderSchema = Joi.object({
  judul: Joi.string().required().messages({
    "string.empty": "Judul reminder harus diisi.",
  }),
  deskripsi: Joi.string().required().messages({
    "string.empty": "Deskripsi reminder harus diisi.",
  }),
  tanggal_reminder: Joi.date().iso().required().messages({
    "any.required": "Tanggal reminder harus diisi.",
  }),
  id_desa: Joi.number().integer().allow(null),
});

const updateReminderSchema = Joi.object({
  judul: Joi.string(),
  deskripsi: Joi.string(),
  tanggal_reminder: Joi.date().iso(),
  id_desa: Joi.number().integer().allow(null),
});

export { reminderSchema, updateReminderSchema };
