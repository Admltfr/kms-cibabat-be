import Joi from "joi";

const createDesaSchema = Joi.object({
  name: Joi.string().required().max(255).messages({
    "string.empty": "Nama desa harus diisi.",
    "any.required": "Nama desa harus diisi.",
  }),
  password: Joi.string().required().min(8).messages({
    "string.empty": "Password harus diisi.",
    "string.min": "Password minimal 8 karakter.",
  }),
  password_confirmation: Joi.string()
    .valid(Joi.ref("password"))
    .required()
    .messages({
      "any.only": "Konfirmasi password tidak cocok.",
      "any.required": "Konfirmasi password harus diisi.",
    }),
});

export { createDesaSchema };
