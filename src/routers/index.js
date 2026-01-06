const express = require('express');
const authRouter = require('./auth.route');
const { publicTest, privateTest } = require('../controllers/test.controller');
const authGuardMiddleware = require('../middleware/authGuard.middleware');
const postRouter = require('./post.route');
const commentRouter = require('./comment.route');
const likeRouter = require('./like.route');
const hashtagRouter = require('./hashtag.route');

const v1Router = express.Router();

v1Router.use('/auth', authRouter);
v1Router.use('/posts', authGuardMiddleware, postRouter);
v1Router.use('/comments', commentRouter);
v1Router.use('/likes', authGuardMiddleware, likeRouter);
v1Router.use('/hashtags', hashtagRouter);

// v1Router.get('/public', publicTest);
// v1Router.get('/private', authGuardMiddleware, privateTest);

module.exports = v1Router;
