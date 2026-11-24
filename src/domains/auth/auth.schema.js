import Joi from "joi";

const loginSchema = Joi.object({
  login: Joi.string().required().messages({
    "string.empty": "Email atau username harus diisi.",
    "any.required": "Email atau username harus diisi.",
  }),
  password: Joi.string().required().messages({
    "string.empty": "Password harus diisi.",
    "any.required": "Password harus diisi.",
  }),
});

const registerSchema = Joi.object({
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

  alamat: Joi.string().allow(null, "").max(255),
  id_desa: Joi.number().integer().allow(null, "").messages({
    "any.required": "Desa harus dipilih.",
  }),
  id_posyandu: Joi.number().integer().allow(null),
  status: Joi.boolean().allow(null, 0, 1),
})
  .or("username", "email")
  .messages({
    "object.missing": "Username atau email wajib diisi salah satu",
  });

const registerDesaSchema = Joi.object({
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
    }),
  jabatan: Joi.string().allow(null, "").max(255),
  no_hp: Joi.string().allow(null, "").max(50),
  alamat: Joi.string().allow(null, "").max(255),
  id_desa: Joi.number().integer().allow(null, ""),
});

const updateProfileSchema = Joi.object({
  nama: Joi.string().max(255),
  username: Joi.string().allow(null, "").max(255),
  email: Joi.string().email().allow(null, "").max(255),
  password: Joi.string().min(8).allow(null, ""),
  password_confirmation: Joi.string()
    .valid(Joi.ref("password"))
    .when("password", {
      is: Joi.exist(),
      then: Joi.required(),
      otherwise: Joi.optional(),
    }),
});

const updateUserSchema = Joi.object({
  nama: Joi.string().max(255),
  username: Joi.string().allow(null, "").max(255),
  email: Joi.string().email().allow(null, "").max(255),
  password: Joi.string().min(6).allow(null, ""),
  alamat: Joi.string().allow(null, "").max(255),
  id_desa: Joi.number().integer(),
  id_posyandu: Joi.number().integer().allow(null),
  status: Joi.boolean().allow(null, 0, 1),
});

export {
  loginSchema,
  registerSchema,
  updateProfileSchema,
  updateUserSchema,
  registerDesaSchema,
};
