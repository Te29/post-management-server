const Joi = require('joi');
const { paginationValidationSchema } = require('./common.validation');

const baseValidationSchema = {
  title: Joi.string().trim().min(3).max(100).messages({
    'string.base': '{{#label}} must be a string',
    'string.empty': '{{#label}} cannot be empty',
    'string.min': '{{#label}} must be at least {{#limit}} characters long',
    'string.max': '{{#label}} must be at most {{#limit}} characters long',
    'any.required': '{{#label}} is required',
  }),
  content: Joi.string().trim().min(1).max(1000).messages({
    'string.base': '{{#label}} must be a string',
    'string.empty': '{{#label}} cannot be empty',
    'string.min': '{{#label}} must be at least {{#limit}} characters long',
    'string.max': '{{#label}} must be at most {{#limit}} characters long',
    'any.required': '{{#label}} is required',
  }),
};

const postValidateSchema = {
  search: Joi.object({
    q: Joi.string().trim().min(1).max(100).messages({
      'string.base': '{{#label}} must be a string',
      'string.empty': '{{#label}} cannot be empty',
      'string.min': '{{#label}} must be at least {{#limit}} characters long',
      'string.max': '{{#label}} must be at most {{#limit}} characters long',
    }),
    ...paginationValidationSchema,
  }),
  create: Joi.object({
    title: baseValidationSchema.title.required(),
    content: baseValidationSchema.content.required(),
  }),
  update: Joi.object({
    ...baseValidationSchema,
  }),
};

module.exports = postValidateSchema;
