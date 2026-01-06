const badRequestErrorHandler = require('./badRequestErrorHandler');
const conflictsErrorHandler = require('./conflictsErrorHandler');
const finalErrorHandler = require('./finalErrorHandler');
const forbiddenErrorHandler = require('./forbiddenErrorHandler');
const notFoundErrorHandler = require('./notFoundErrorHandler');
const unauthorizedErrorHandler = require('./unauthorizedErrorHandler');

const errorMiddleware = [
  badRequestErrorHandler, //handle 400 error
  unauthorizedErrorHandler, //401
  forbiddenErrorHandler, // 403
  notFoundErrorHandler, // 404
  conflictsErrorHandler, // 409
  finalErrorHandler, // final unexpected error
];

module.exports = errorMiddleware;
