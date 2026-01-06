const ValidationException = require('../exceptions/validation.exception');
const mongoose = require('mongoose');

const validateBody = (schema) => {
  return async (req, res, next) => {
    try {
      const value = await schema.validateAsync(req.body, {
        stripUnknown: true,
        allowUnknown: true,
      });
      req.body = value;
      next();
    } catch (error) {
      const message = error.details?.[0]?.message || error.message;
      next(new ValidationException(message));
    }
  };
};

const validateQuery = (schema) => {
  return async (req, res, next) => {
    try {
      const value = await schema.validateAsync(req.query, {
        stripUnknown: true,
        allowUnknown: true,
        convert: true,
      });
      Object.assign(req.query, value);
      next();
    } catch (error) {
      const message = error.details?.[0]?.message || error.message;
      next(new ValidationException(message));
    }
  };
};

const validateObjectId = (key) => {
  return (req, res, next) => {
    if (!mongoose.Types.ObjectId.isValid(req.params[key])) {
      throw new ValidationException(`${key} is not a valid ObjectId`);
    }
    next();
  };
};

module.exports = { validateBody, validateQuery, validateObjectId };
