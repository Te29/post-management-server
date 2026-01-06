const cors = require('cors');
const helmet = require('helmet');
const express = require('express');
const v1Router = require('./routers');
const config = require('./utils/config');
const { logger } = require('./utils/logger');
const morganMiddleware = require('./middleware/morgan.middleware');
const rateLmiter = require('./middleware/rateLimit.middleware');
const errorMiddleware = require('./middleware/error');

const app = express();

app.use(helmet());
app.use(rateLmiter);
app.use(cors());
app.use(morganMiddleware);
app.use(express.json());

app.use('/v1', v1Router);

errorMiddleware.forEach((handler) => app.use(handler));

module.exports = app;
