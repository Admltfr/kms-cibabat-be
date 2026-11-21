import Joi from "joi";

const createStatistikSchema = Joi.object({
  id_anak: Joi.number().integer().required().messages({
    "any.required": "Anak harus dipilih.",
  }),
  tinggi: Joi.number().required().messages({
    "any.required": "Tinggi harus diisi.",
  }),
  berat: Joi.number().required().messages({
    "any.required": "Berat harus diisi.",
  }),
  lingkar_kepala: Joi.number().allow(null),
  lingkar_lengan: Joi.number().allow(null),
  date: Joi.date().iso().allow(null),
  note: Joi.string().allow(null, "").max(255),
  z_score_berat: Joi.number().allow(null),
  z_score_tinggi: Joi.number().allow(null),
  z_score_lingkar_kepala: Joi.number().allow(null),
  z_score_gizi: Joi.number().allow(null),
});

const updateStatistikSchema = Joi.object({
  id_anak: Joi.number().integer().allow(null),
  tinggi: Joi.number(),
  berat: Joi.number(),
  lingkar_kepala: Joi.number().allow(null),
  lingkar_lengan: Joi.number().allow(null),
  date: Joi.date().iso().allow(null),
  note: Joi.string().allow(null, "").max(255),
  z_score_berat: Joi.number().allow(null),
  z_score_tinggi: Joi.number().allow(null),
  z_score_lingkar_kepala: Joi.number().allow(null),
  z_score_gizi: Joi.number().allow(null),
});

export { createStatistikSchema, updateStatistikSchema };
