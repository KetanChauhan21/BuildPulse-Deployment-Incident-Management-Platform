const IORedis = require('ioredis');
const config = require('../../config/env');

let connection;
let hasLoggedConnectionError = false;

const getRedisConnection = () => {
  if (!connection) {
    connection = new IORedis(config.redis.url, {
      maxRetriesPerRequest: null,
      enableReadyCheck: false,
    });

    connection.on('error', (error) => {
      if (hasLoggedConnectionError) {
        return;
      }

      hasLoggedConnectionError = true;
      const message = `Redis connection unavailable at ${config.redis.url}: ${error.message}`;
      if (config.isProduction) {
        console.error(message);
      } else {
        console.warn(message);
      }
    });
  }

  return connection;
};

const closeRedisConnection = async () => {
  if (connection) {
    await connection.quit();
    connection = null;
    hasLoggedConnectionError = false;
  }
};

module.exports = {
  getRedisConnection,
  closeRedisConnection,
};
