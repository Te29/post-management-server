const supertest = require('supertest');
const mongoose = require('mongoose');
const app = require('../../src/app');
const { createTestUser } = require('../helper');
const PostModel = require('../../src/models/post.model');

describe('Post resource', () => {
  let testUser;
  let authToken;
  beforeEach(async () => {
    const { user, token } = await createTestUser();
    testUser = user;
    authToken = token;
  });

  describe('POST /v1/posts', () => {
    it('should create a new post when authenticated', async () => {
      const postData = {
        title: 'test title',
        content: 'test content',
      };

      const res = await supertest(app)
        .post('/v1/posts')
        .set('Authorization', `Bearer ${authToken}`)
        .send(postData);

      expect(res.status).toBe(201);
      expect(res.body.data.title).toBe(postData.title);
      expect(res.body.data.content).toBe(postData.content);
      expect(res.body.data.user).toBe(testUser._id.toString());

      const post = await PostModel.findById(res.body.data._id);
      expect(post.title).toBe(postData.title);
      expect(post.content).toBe(postData.content);
      expect(post.user.toString()).toBe(testUser._id.toString());
    });

    it('should return 401 when not authenticated', async () => {
      const postData = {
        title: 'test title',
        content: 'test content',
      };

      const res = await supertest(app).post('/v1/posts').send(postData);

      expect(res.status).toBe(401);
    });

    it('should return 400 when title is missing', async () => {
      const postData = {
        content: 'test content',
      };

      const res = await supertest(app)
        .post('/v1/posts')
        .set('Authorization', `Bearer ${authToken}`)
        .send(postData);

      expect(res.status).toBe(400);
    });

    it('should return 400 when content is missing', async () => {
      const postData = {
        title: 'test title',
      };

      const res = await supertest(app)
        .post('/v1/posts')
        .set('Authorization', `Bearer ${authToken}`)
        .send(postData);

      expect(res.status).toBe(400);
    });

    it('should return 400 when title is too short', async () => {
      const postData = {
        title: 'ab',
        content: 'test content',
      };

      const res = await supertest(app)
        .post('/v1/posts')
        .set('Authorization', `Bearer ${authToken}`)
        .send(postData);

      expect(res.status).toBe(400);
    });

    it('should return 400 when title exceeds max length', async () => {
      const postData = {
        title: 'a'.repeat(101),
        content: 'test content',
      };

      const res = await supertest(app)
        .post('/v1/posts')
        .set('Authorization', `Bearer ${authToken}`)
        .send(postData);

      expect(res.status).toBe(400);
    });

    it('should return 400 when content exceeds max length', async () => {
      const postData = {
        title: 'test title',
        content: 'a'.repeat(1001),
      };

      const res = await supertest(app)
        .post('/v1/posts')
        .set('Authorization', `Bearer ${authToken}`)
        .send(postData);

      expect(res.status).toBe(400);
    });
  });

  describe('GET /v1/posts', () => {
    it('should return empty array when no posts exist', async () => {
      const res = await supertest(app)
        .get('/v1/posts')
        .query({ page: 1, limit: 10 })
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toEqual([]);
    });

    it('should return all posts', async () => {
      await PostModel.create([
        { title: 'Post 1', content: 'Content 1', user: testUser._id },
        { title: 'Post 2', content: 'Content 2', user: testUser._id },
      ]);

      const res = await supertest(app)
        .get('/v1/posts')
        .query({ page: 1, limit: 10 })
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(2);
    });

    it('should support pagination with page and limit', async () => {
      await PostModel.create([
        { title: 'Post 1', content: 'Content 1', user: testUser._id },
        { title: 'Post 2', content: 'Content 2', user: testUser._id },
        { title: 'Post 3', content: 'Content 3', user: testUser._id },
      ]);

      const res = await supertest(app)
        .get('/v1/posts')
        .query({ page: 1, limit: 2 })
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(2);
    });

    it('should return second page of posts', async () => {
      await PostModel.create([
        { title: 'Post 1', content: 'Content 1', user: testUser._id },
        { title: 'Post 2', content: 'Content 2', user: testUser._id },
        { title: 'Post 3', content: 'Content 3', user: testUser._id },
      ]);

      const res = await supertest(app)
        .get('/v1/posts')
        .query({ page: 2, limit: 2 })
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
    });

    it('should return 401 when not authenticated', async () => {
      const res = await supertest(app).get('/v1/posts');

      expect(res.status).toBe(401);
    });
  });

  describe('GET /v1/posts/:id', () => {
    it('should return a post by id', async () => {
      const post = await PostModel.create({
        title: 'Test Post',
        content: 'Test Content',
        user: testUser._id,
      });

      const res = await supertest(app)
        .get(`/v1/posts/${post._id}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe('Test Post');
      expect(res.body.data.content).toBe('Test Content');
    });

    it('should return 404 when post does not exist', async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const res = await supertest(app)
        .get(`/v1/posts/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(404);
    });

    it('should return 400 when id is invalid', async () => {
      const res = await supertest(app)
        .get('/v1/posts/invalid-id')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(400);
    });

    it('should return 401 when not authenticated', async () => {
      const post = await PostModel.create({
        title: 'Test Post',
        content: 'Test Content',
        user: testUser._id,
      });

      const res = await supertest(app).get(`/v1/posts/${post._id}`);

      expect(res.status).toBe(401);
    });
  });

  describe('PUT /v1/posts/:id', () => {
    it('should update a post when owner is authenticated', async () => {
      const post = await PostModel.create({
        title: 'Original Title',
        content: 'Original Content',
        user: testUser._id,
      });

      const updateData = {
        title: 'Updated Title',
        content: 'Updated Content',
      };

      const res = await supertest(app)
        .put(`/v1/posts/${post._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData);

      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe(updateData.title);
      expect(res.body.data.content).toBe(updateData.content);

      const updatedPost = await PostModel.findById(post._id);
      expect(updatedPost.title).toBe(updateData.title);
      expect(updatedPost.content).toBe(updateData.content);
    });

    it('should update title while keeping content', async () => {
      const post = await PostModel.create({
        title: 'Original Title',
        content: 'Original Content',
        user: testUser._id,
      });

      const res = await supertest(app)
        .put(`/v1/posts/${post._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ title: 'New Title', content: 'Original Content' });

      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe('New Title');
      expect(res.body.data.content).toBe('Original Content');
    });

    it('should update content while keeping title', async () => {
      const post = await PostModel.create({
        title: 'Original Title',
        content: 'Original Content',
        user: testUser._id,
      });

      const res = await supertest(app)
        .put(`/v1/posts/${post._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ title: 'Original Title', content: 'New Content' });

      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe('Original Title');
      expect(res.body.data.content).toBe('New Content');
    });

    it('should return 403 when user is not the owner', async () => {
      const { user: otherUser } = await createTestUser();
      const post = await PostModel.create({
        title: 'Original Title',
        content: 'Original Content',
        user: otherUser._id,
      });

      const res = await supertest(app)
        .put(`/v1/posts/${post._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ title: 'Hacked Title' });

      expect(res.status).toBe(403);
    });

    it('should return 404 when post does not exist', async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const res = await supertest(app)
        .put(`/v1/posts/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ title: 'New Title' });

      expect(res.status).toBe(404);
    });

    it('should return 400 when title is too short', async () => {
      const post = await PostModel.create({
        title: 'Original Title',
        content: 'Original Content',
        user: testUser._id,
      });

      const res = await supertest(app)
        .put(`/v1/posts/${post._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ title: 'ab' });

      expect(res.status).toBe(400);
    });

    it('should return 401 when not authenticated', async () => {
      const post = await PostModel.create({
        title: 'Original Title',
        content: 'Original Content',
        user: testUser._id,
      });

      const res = await supertest(app)
        .put(`/v1/posts/${post._id}`)
        .send({ title: 'New Title' });

      expect(res.status).toBe(401);
    });
  });

  describe('DELETE /v1/posts/:id', () => {
    it('should delete a post when owner is authenticated', async () => {
      const post = await PostModel.create({
        title: 'To Delete',
        content: 'Content',
        user: testUser._id,
      });

      const res = await supertest(app)
        .delete(`/v1/posts/${post._id}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(204);

      const deletedPost = await PostModel.findById(post._id);
      expect(deletedPost).toBeNull();
    });

    it('should return 403 when user is not the owner', async () => {
      const { user: otherUser } = await createTestUser();
      const post = await PostModel.create({
        title: 'Not My Post',
        content: 'Content',
        user: otherUser._id,
      });

      const res = await supertest(app)
        .delete(`/v1/posts/${post._id}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(403);

      const existingPost = await PostModel.findById(post._id);
      expect(existingPost).not.toBeNull();
    });

    it('should return 404 when post does not exist', async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const res = await supertest(app)
        .delete(`/v1/posts/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(404);
    });

    it('should return 400 when id is invalid', async () => {
      const res = await supertest(app)
        .delete('/v1/posts/invalid-id')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(400);
    });

    it('should return 401 when not authenticated', async () => {
      const post = await PostModel.create({
        title: 'To Delete',
        content: 'Content',
        user: testUser._id,
      });

      const res = await supertest(app).delete(`/v1/posts/${post._id}`);

      expect(res.status).toBe(401);
    });
  });
});
