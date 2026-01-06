const { Router } = require('express');
const authGuardMiddleware = require('../middleware/authGuard.middleware');
const {
  validateBody,
  validateQuery,
  validateObjectId,
} = require('../middleware/validation.middleware');
const {
  createComment,
  getCommentsByPostId,
  updateCommentById,
  deleteCommentById,
} = require('../controllers/comment.controller');
const commentValidationSchema = require('../validations/comment.validation');

const commentRouter = Router();

commentRouter.post(
  '/',
  authGuardMiddleware,
  validateBody(commentValidationSchema.create),
  createComment
);
commentRouter.get(
  '/',
  validateQuery(commentValidationSchema.getCommentsByPost),
  getCommentsByPostId
);
commentRouter.put(
  '/:id',
  authGuardMiddleware,
  validateObjectId('id'),
  validateBody(commentValidationSchema.update),
  updateCommentById
);
commentRouter.delete(
  '/:id',
  authGuardMiddleware,
  validateObjectId('id'),
  deleteCommentById
);

module.exports = commentRouter;
