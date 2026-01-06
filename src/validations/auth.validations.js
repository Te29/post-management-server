const Joi = require('joi');

const baseAuthSchema = {
  username: Joi.string().alphanum().min(2).max(20).required().messages({
    'string.min': 'Username must be at least 2 characters',
    'string.max': 'Username must no more than 20 characters',
    'string.alphanum': 'Username can only contain alphanumeric character',
    'any.required': 'Username is required',
  }),
  password: Joi.string()
    .required()
    .min(6)
    .max(20)
    .pattern(/[A-Z]/, 'uppercase')
    .pattern(/[a-z]/, 'lowercase')
    .pattern(/[0-9]/, 'digit')
    .pattern(/[!@#$%^&*]/, 'special character')
    .messages({
      'string.min': 'Password must be at least 6 characters',
      'string.max': 'Password must be no more than 20 characters',
      'string.pattern.name': 'Password must contain at least one {{#name}}',
      'any.required': 'Password is required',
    }),
};

const authValidationSchema = {
  register: Joi.object({
    ...baseAuthSchema,
  }),
  login: Joi.object({
    ...baseAuthSchema,
  }),
};

module.exports = authValidationSchema;
