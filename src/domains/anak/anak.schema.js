import Joi from "joi";

const createAnakByParentSchema = Joi.object({
  nama: Joi.string().required().min(3).messages({
    "string.empty": "Nama anak harus diisi.",
    "string.min": "Nama anak minimal 3 karakter.",
  }),
  panggilan: Joi.string().allow(null, ""),
  tanggal_lahir: Joi.date().iso().required().messages({
    "any.required": "Tanggal lahir harus diisi.",
  }),
  alamat: Joi.string().allow(null, ""),
  gender: Joi.string()
    .valid("LAKI_LAKI", "PEREMPUAN", "Laki-laki", "Perempuan")
    .required()
    .messages({
      "any.required": "Jenis kelamin harus dipilih.",
    }),
  image: Joi.string().allow(null, ""),
});

const createAnakByKaderSchema = Joi.object({
  nama: Joi.string().required().min(3).messages({
    "string.empty": "Nama anak harus diisi.",
    "string.min": "Nama anak minimal 3 karakter.",
  }),
  panggilan: Joi.string().allow(null, ""),
  tanggal_lahir: Joi.date().iso().required().messages({
    "any.required": "Tanggal lahir harus diisi.",
  }),
  alamat: Joi.string().allow(null, ""),
  gender: Joi.string()
    .valid("LAKI_LAKI", "PEREMPUAN", "Laki-laki", "Perempuan")
    .required()
    .messages({
      "any.required": "Jenis kelamin harus dipilih.",
    }),
  image: Joi.string().allow(null, ""),
  id_orang_tua: Joi.number().integer().required().messages({
    "any.required": "Orang tua harus dipilih.",
  }),
});

const updateAnakSchema = Joi.object({
  nama: Joi.string().min(3),
  panggilan: Joi.string().allow(null, ""),
  tanggal_lahir: Joi.date().iso(),
  alamat: Joi.string().allow(null, ""),
  gender: Joi.string().valid(
    "LAKI_LAKI",
    "PEREMPUAN",
    "Laki-laki",
    "Perempuan",
  ),
  image: Joi.string().allow(null, ""),
  id_orang_tua: Joi.number().integer().allow(null),
  id_posyandu: Joi.number().integer().allow(null),
  id_desa: Joi.number().integer().allow(null),
  status: Joi.boolean().allow(0, 1),
});

export { createAnakByParentSchema, createAnakByKaderSchema, updateAnakSchema };
