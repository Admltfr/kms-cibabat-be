import Joi from "joi";

const createPerangkatDesaSchema = Joi.object({
  nama: Joi.string().required().max(255).messages({
    "string.empty": "Nama harus diisi.",
    "any.required": "Nama harus diisi.",
  }),
  username: Joi.string().allow(null, "").max(255),
  email: Joi.string().email().allow(null, "").max(255),
  password: Joi.string().required().min(6).messages({
    "string.empty": "Password harus diisi.",
    "string.min": "Password minimal 6 karakter.",
    "any.required": "Password harus diisi.",
  }),
  password_confirmation: Joi.string()
    .valid(Joi.ref("password"))
    .when("password", {
      is: Joi.exist(),
      then: Joi.required(),
      otherwise: Joi.optional(),
    })
    .messages({
      "any.only": "Password konfirmasi tidak sesuai.",
      "any.required": "Password konfirmasi harus diisi.",
    }),
  jabatan: Joi.string().allow(null, "").max(255),
  no_hp: Joi.string().allow(null, "").max(50),
  alamat: Joi.string().allow(null, "").max(255),
  id_desa: Joi.number().integer().allow(null),
  status: Joi.boolean().allow(null, 0, 1),
})
  .or("username", "email")
  .messages({
    "object.missing": "Username atau email wajib diisi salah satu.",
  });

const updatePerangkatDesaSchema = Joi.object({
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
  jabatan: Joi.string().allow(null, "").max(255),
  no_hp: Joi.string().allow(null, "").max(50),
  alamat: Joi.string().allow(null, "").max(255),
  id_desa: Joi.number().integer().allow(null),
  status: Joi.boolean().allow(null, 0, 1),
})
  .min(1)
  .messages({
    "object.min": "Minimal satu field harus diisi untuk pembaruan.",
  });

export { createPerangkatDesaSchema, updatePerangkatDesaSchema };
