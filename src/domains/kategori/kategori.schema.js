import Joi from "joi";

const kategoriSchema = Joi.object({
  name: Joi.string().required().messages({
    "string.empty": "Nama kategori harus diisi.",
    "any.required": "Nama kategori harus diisi.",
  }),
});

export { kategoriSchema };
