const ForbiddenException = require('../exceptions/forbidden.exception');
const CommentModel = require('../models/comment.model');
const PostModel = require('../models/post.model');

const createComment = async (req, res, next) => {
  try {
    const { content, post: postId } = req.body;

    const post = await PostModel.findByIdOrFail(postId);

    const comment = new CommentModel({
      content,
      post: postId,
      user: req.user.id,
    });
    await comment.save();

    post.commentCount++;
    await post.save();

    res.status(201).json({
      success: true,
      data: comment,
    });
  } catch (error) {
    next(error);
  }
};

const getCommentsByPostId = async (req, res, next) => {
  try {
    const { post: postId, page, limit } = req.query;

    await PostModel.findByIdOrFail(postId);

    const comments = await CommentModel.find({ post: postId })
      .populate('user', 'username')
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ createdAt: 1 })
      .exec();

    res.json({
      success: true,
      data: comments,
    });
  } catch (error) {
    next(error);
  }
};

const updateCommentById = async (req, res, next) => {
  try {
    const comment = await CommentModel.findByIdOrFail(req.params.id);
    console.log(comment);
    await checkUserOwnsComment(comment, req.user.id);
    comment.set(req.body);
    await comment.save();
    res.json({
      success: true,
      data: comment,
    });
  } catch (error) {
    next(error);
  }
};

const deleteCommentById = async (req, res, next) => {
  try {
    const comment = await CommentModel.findByIdOrFail(req.params.id);
    await checkUserOwnsComment(comment, req.user.id);
    await comment.deleteOne();

    await PostModel.findByIdAndUpdate(comment.post, {
      $inc: { commentCount: -1 },
    });
    res.sendStatus(204);
  } catch (error) {
    next(error);
  }
};

const checkUserOwnsComment = (comment, userId) => {
  if (comment.user.toString() !== userId) {
    throw new ForbiddenException(
      'You do not have permission to perform this action'
    );
  }
};

module.exports = {
  createComment,
  getCommentsByPostId,
  updateCommentById,
  deleteCommentById,
};
