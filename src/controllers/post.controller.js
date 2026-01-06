const ForbiddenException = require('../exceptions/forbidden.exception');
const NotFoundException = require('../exceptions/notFound.exception');
const PostModel = require('../models/post.model');
const Hashtag = require('../models/hashtag.model');
const mongoose = require('mongoose');
const LikeModel = require('../models/like.model');

const createPost = async (req, res, next) => {
  //const session = await mongoose.startSession();
  try {
    //  await session.startTransaction();
    const { title, content } = req.body;
    const post = new PostModel({
      title,
      content,
      user: req.user.id,
    });

    const hashtags = extractHashtags(content);
    if (hashtags.length > 0) {
      const hashtagDocs = await Promise.all(
        hashtags.map((h) =>
          // Hashtag.createOrUpdateHashtagByName(h, post._id, session)
          Hashtag.createOrUpdateHashtagByName(h, post._id)
        )
      );
      post.hashtags = hashtagDocs.map((d) => d._id);
    }
    // await post.save({ session });
    await post.save();
    // await session.commitTransaction();

    res.status(201).json({ success: true, data: post });
  } catch (error) {
    // await session.abortTransaction();
    next(error);
  }
  // finally {
  //   session.endSession();
  // }
};

const getAllPosts = async (req, res, next) => {
  try {
    const { page, limit, q } = req.query;

    const searchQuery = q ? { $text: { $search: q } } : {};

    const posts = await PostModel.find(searchQuery)
      .skip((page - 1) * limit)
      .limit(limit)
      .exec();

    res.json({
      success: true,
      data: posts,
    });
  } catch (error) {
    next(error);
  }
};

const getPostById = async (req, res, next) => {
  try {
    const postId = req.params.id;

    const post = await PostModel.findById(postId)
      .populate('user', 'username')
      .exec();

    if (!post) {
      throw new NotFoundException(`Post not found ${req.params.id}`);
    }
    res.json({
      success: true,
      data: post,
    });
  } catch (error) {
    next(error);
  }
};

const updatePostById = async (req, res, next) => {
  try {
    const postId = req.params.id;
    const post = await await PostModel.findByIdOrFail(postId);
    checkUserOwnsPost(post, req.user.id);
    const { content } = req.body;
    const hashtagsFromUpdatedPost = extractHashtags(content);
    await post.populate('hashtags');
    const hashtagsFromPreviousPost = post.hashtags.map(({ name }) => name);

    const { addedHashtags, removedHashtags } = getHashtagDiffs(
      hashtagsFromPreviousPost,
      hashtagsFromUpdatedPost
    );

    if (addedHashtags.length > 0 || removedHashtags.length > 0) {
      const addedHashtagDocs =
        addedHashtags.length > 0
          ? await Promise.all(
              addedHashtags.map((h) =>
                Hashtag.createOrUpdateHashtagByName(h, post._id)
              )
            )
          : [];
      if (removedHashtags.length > 0) {
        const removedHashtagIds = post.hashtags
          .filter((tag) => removedHashtags.includes(tag.name))
          .map((t) => t._id);

        await Hashtag.updateMany(
          {
            _id: { $in: removedHashtagIds },
          },
          {
            $pull: {
              recentPosts: post._id,
            },
            $inc: { postCount: -1 },
          }
        ).exec();
      }

      const remainingHashtagIds = post.hashtags
        .filter((tag) => !removedHashtags.includes(tag.name))
        .map((t) => t._id);

      post.hashtags = [
        ...addedHashtagDocs.map((doc) => doc._id),
        ...remainingHashtagIds,
      ];
    }

    post.set(req.body);
    await post.save();
    res.json({
      success: true,
      data: post,
    });
  } catch (error) {
    next(error);
  }
};

const deletePostById = async (req, res, next) => {
  try {
    const postId = req.params.id;

    const post = await PostModel.findByIdOrFail(postId);

    checkUserOwnsPost(post, req.user.id);

    await Hashtag.updateMany(
      {
        _id: { $in: post.hashtags },
      },
      {
        $pull: {
          recentPosts: post._id,
        },
        $inc: { postCount: -1 },
      }
    ).exec();

    await post.deleteOne();
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

const getUserPostLikes = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const likes = await LikeModel.find({ user: userId, post: id }).exec();
    console.log(likes);

    let postLike = null;
    const commentLikes = [];
    likes.forEach((like) => {
      if (like.targetType === 'Post') {
        postLike = like._id;
      } else {
        commentLikes.push(like._id);
      }
    });

    const response = {
      post: postLike,
      comment: commentLikes,
    };
    res.json({ success: true, data: response });
  } catch (error) {
    next(error);
  }
};

const checkUserOwnsPost = (post, userId) => {
  if (post.user.toString() !== userId) {
    throw new ForbiddenException(
      'You do not have permission to perform this action'
    );
  }
};

const extractHashtags = (content) => {
  const hashtags = content.match(/#[a-zA-Z0-9_]+/g) || [];
  return [...new Set(hashtags.map((h) => h.slice(1)))];
};

const getHashtagDiffs = (oldHashtags, newHashtags) => {
  const oldHashtagsSet = new Set(oldHashtags);
  const newHashtagsSet = new Set(newHashtags);
  const addedHashtags = newHashtags.filter((tag) => !oldHashtagsSet.has(tag));
  const removedHashtags = oldHashtags.filter((tag) => !newHashtagsSet.has(tag));
  return {
    addedHashtags,
    removedHashtags,
  };
};

module.exports = {
  createPost,
  getAllPosts,
  getPostById,
  updatePostById,
  deletePostById,
  getUserPostLikes,
};
