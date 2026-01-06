const Joi = require('joi');
const mongoose = require('mongoose');

const paginationValidationSchema = {
  limit: Joi.number().integer().min(1).max(100).default(10).messages({
    'number.base': '{{#label}} must be a number',
    'number.integer': '{{#label}} must be an integer',
    'number.min': '{{#label}} must be at least {{#limit}}',
    'number.max': '{{#label}} must be at most {{#limit}}',
  }),
  page: Joi.number().integer().min(1).default(1).messages({
    'number.base': '{{#label}} must be a number',
    'number.integer': '{{#label}} must be an integer',
    'number.min': '{{#label}} must be at least {{#limit}}',
  }),
};

const objectIdValidator = (value, helpers) => {
  if (!mongoose.Types.ObjectId.isValid(value)) {
    return helpers.error('any.invalid');
  }
  return value;
};

const objectIdValidationSchema = Joi.string()
  .custom(objectIdValidator, 'objectId validation')
  .messages({
    'string.base': '{{#label}} must be a string',
    'any.invalid': '{{#label}} must be a valid object id',
    'any.required': '{{#label}} is required',
  });

module.exports = { paginationValidationSchema, objectIdValidationSchema };
