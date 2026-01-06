const { Router } = require('express');
const { validateQuery } = require('../middleware/validation.middleware');
const hashtagValidationSchema = require('../validations/hashtag.validation');
const { getPopularHashtags } = require('../controllers/hashtag.controller');

const hashtagRouter = Router();

hashtagRouter.get(
  '/popular',
  validateQuery(hashtagValidationSchema.popular),
  getPopularHashtags
);

module.exports = hashtagRouter;
