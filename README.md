# Post Management Server

A Node.js/Express backend API for a social media-like platform that allows users to create, manage, and interact with posts, comments, and likes. Features hashtag tracking, JWT authentication, and AWS Lambda deployment support.

## Tech Stack

- **Runtime:** Node.js 22.x
- **Framework:** Express.js 5.x
- **Database:** MongoDB with Mongoose ODM
- **Authentication:** JWT (jsonwebtoken) + bcryptjs
- **Validation:** Joi
- **Documentation:** Swagger/OpenAPI
- **Testing:** Jest + Supertest
- **Deployment:** Serverless Framework (AWS Lambda)

## Features

- User registration and authentication with JWT
- CRUD operations for posts with full-text search
- Comments system with pagination
- Like system for posts and comments
- Automatic hashtag extraction and popularity tracking
- Rate limiting and security headers
- Structured logging with Winston
- API documentation with Swagger UI

## Getting Started

### Prerequisites

- Node.js 22.x or higher
- MongoDB instance (local or Atlas)

### Installation

```bash
npm install
```

### Environment Variables

Create a `.env.development` file in the root directory:

```env
DB_CONNECTION_STRING=mongodb://localhost:27017/post-management
JWT_KEY=your-secret-key
PORT=3000
NODE_ENV=development
LOG_LEVEL=debug
```

### Running the Server

```bash
# Development mode with auto-reload
npm run dev

# Debug mode
npm run debug

# Local serverless development
npm run serverless:dev
```

The server will start at `http://localhost:3000`

## API Documentation

Swagger UI is available at `/api-docs` when the server is running.

### Base URL

All API endpoints are prefixed with `/v1`

### Authentication

Most endpoints require a Bearer token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

### Endpoints

#### Auth (Public)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/v1/auth/register` | Register a new user |
| POST | `/v1/auth/login` | Login and receive JWT token |

#### Posts (Auth Required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/v1/posts` | Get all posts (supports pagination & search) |
| GET | `/v1/posts/:id` | Get post by ID |
| POST | `/v1/posts` | Create a new post |
| PUT | `/v1/posts/:id` | Update a post (owner only) |
| DELETE | `/v1/posts/:id` | Delete a post (owner only) |
| GET | `/v1/posts/:id/likes` | Get users who liked the post |

#### Comments

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/v1/comments?post=<postId>` | Get comments for a post |
| POST | `/v1/comments` | Create a comment (Auth Required) |
| PUT | `/v1/comments/:id` | Update a comment (Auth Required) |
| DELETE | `/v1/comments/:id` | Delete a comment (Auth Required) |

#### Likes (Auth Required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/v1/likes` | Like a post or comment |
| DELETE | `/v1/likes/:id` | Remove a like |

#### Hashtags

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/v1/hashtags/popular` | Get popular hashtags |

## Project Structure

```
src/
├── index.js              # Entry point
├── app.js                # Express app configuration
├── serverless.js         # Lambda handler
├── models/               # Mongoose schemas
├── controllers/          # Business logic
├── routers/              # API routes
├── middleware/           # Express middleware
├── validations/          # Joi schemas
├── exceptions/           # Custom error classes
└── utils/                # Utilities (config, db, jwt, logger)
```

## Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage
```

## Deployment

### AWS Lambda

```bash
# Deploy to production
npm run serverless:deploy

# View production logs
npm run serverless:log

# Remove deployment
npm run serverless:remove
```

## Validation Rules

- **Username:** 2-20 alphanumeric characters
- **Password:** 6-20 characters with uppercase, lowercase, digit, and special character
- **Post title:** Max 100 characters
- **Post/Comment content:** Max 1000 characters

## License

ISC
