import Joi from "joi";

const createPostSchema = Joi.object({
  user_id: Joi.number().integer().required().messages({
    "any.required": "User ID harus diisi.",
  }),
  title: Joi.string().required().messages({
    "string.empty": "Title harus diisi.",
  }),
  content: Joi.string().allow(null, ""),
});

const updatePostSchema = Joi.object({
  title: Joi.string(),
  content: Joi.string().allow(null, ""),
  read: Joi.number().integer(),
});

const createCommentSchema = Joi.object({
  user_id: Joi.number().integer().required().messages({
    "any.required": "User ID harus diisi.",
  }),
  post_id: Joi.number().integer().required().messages({
    "any.required": "Post ID harus diisi.",
  }),
  content: Joi.string().required().messages({
    "string.empty": "Content komentar harus diisi.",
  }),
});

export { createPostSchema, updatePostSchema, createCommentSchema };
