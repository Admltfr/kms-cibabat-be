import Joi from "joi";

const updateOrangTuaSchema = Joi.object({
  nama: Joi.string().max(255),
  username: Joi.string().allow(null, "").max(255),
  email: Joi.string().email().allow(null, "").max(255),
  password: Joi.string().min(6).allow(null, ""),
  password_confirmation: Joi.when("password", {
    is: Joi.valid(null, "").optional(),
    then: Joi.string().allow(null, "").optional(),
    otherwise: Joi.string().valid(Joi.ref("password")).required().messages({
      "any.only": "Password konfirmasi tidak sesuai.",
      "any.required": "Password konfirmasi harus diisi.",
    }),
  }),
  alamat: Joi.string().allow(null, "").max(255),
  id_desa: Joi.number().integer().allow(null),
  id_posyandu: Joi.number().integer().allow(null),
  status: Joi.boolean().allow(null, 0, 1),
})
  .min(1)
  .messages({
    "object.min": "Minimal satu field harus diisi untuk pembaruan.",
  });

export { updateOrangTuaSchema };
