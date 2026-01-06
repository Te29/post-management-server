const config = require('./utils/config');
const { logger } = require('./utils/logger');
const connectToDb = require('./utils/db');
const app = require('./app');

connectToDb();

app.listen(config.PORT, () => {
  logger.info(`server listening on port ${config.PORT}`);
});
