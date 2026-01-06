const mongoose = require('mongoose');

const HashtagSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      match: [
        /^[a-zA-Z0-9_]+$/,
        'Hashtag can only contain letters, numbers and underscore',
      ],
    },
    postCount: {
      type: Number,
      default: 0,
    },
    recentPosts: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Post',
      },
    ],
  },
  {
    timestamps: true,
  }
);

const MAX_RECENT_POSTS = 10;

HashtagSchema.statics.createOrUpdateHashtagByName = async function (
  tagName,
  postId
  //   session
) {
  return this.findOneAndUpdate(
    {
      name: tagName,
    },
    {
      $push: {
        recentPosts: {
          $each: [postId],
          $slice: -MAX_RECENT_POSTS,
        },
      },
      $inc: { postCount: 1 },
    },
    {
      upsert: true,
      new: true,
      //   session,
    }
  );
};

module.exports = mongoose.model('Hashtag', HashtagSchema);
