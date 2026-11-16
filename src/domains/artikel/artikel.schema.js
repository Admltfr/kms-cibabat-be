import Joi from "joi";

const artikelSchema = Joi.object({
  judul: Joi.string().required().messages({
    "string.empty": "Judul harus diisi.",
  }),
  kategori: Joi.string().required().messages({
    "string.empty": "Kategori harus diisi.",
  }),
  penulis: Joi.string().required().messages({
    "string.empty": "Penulis harus diisi.",
  }),
  content: Joi.string().required().messages({
    "string.empty": "Content harus diisi.",
  }),
  image: Joi.string().allow(null, ""),
});

export { artikelSchema };
