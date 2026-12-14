import Joi from "joi";

const posyanduSchema = Joi.object({
  id_desa: Joi.number().integer().required().messages({
    "any.required": "Desa harus dipilih.",
  }),
  nama: Joi.string().required().messages({
    "string.empty": "Nama posyandu harus diisi.",
  }),
  alamat: Joi.string().required().messages({
    "string.empty": "Alamat posyandu harus diisi.",
  }),
  latitude: Joi.string().allow(null, ""),
  longitude: Joi.string().allow(null, ""),
});

const approveOrangTuaSchema = Joi.object({
  status: Joi.alternatives()
    .try(Joi.number().valid(0, 1), Joi.string().valid("0", "1"), Joi.boolean())
    .required(),
});

const deleteAnakOlderThanFiveYearsSchema = Joi.object({
  confirm: Joi.boolean().required(),
});

export {
  posyanduSchema,
  approveOrangTuaSchema,
  deleteAnakOlderThanFiveYearsSchema,
};
