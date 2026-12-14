require('dotenv').config();
require('express-async-errors');

const { MongoMemoryServer } = require('mongodb-memory-server');

let server;
let mongoServer;

const startServer = async () => {
  mongoServer = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongoServer.getUri();
  process.env.USE_SYNC_ALERT_EVALUATION = process.env.USE_SYNC_ALERT_EVALUATION || 'true';

  const app = require('./app');
  const config = require('./config/env');
  const { connectDB } = require('./config/db');

  await connectDB();

  server = app.listen(config.port, () => {
    console.log(`SignalOps API running on http://localhost:${config.port}`);
    console.log('Using in-memory MongoDB for local demo data.');
    console.log('Data resets when this process stops.');
  });

  return server;
};

const shutdown = async (exitCode = 0) => {
  const { closeQueues } = require('./common/services/queues');
  const { closeRedisConnection } = require('./common/services/redis');
  const { disconnectDB } = require('./config/db');

  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }

  await closeQueues();
  await closeRedisConnection();
  await disconnectDB();

  if (mongoServer) {
    await mongoServer.stop();
  }

  process.exit(exitCode);
};

process.on('unhandledRejection', (err) => {
  console.error('UNHANDLED REJECTION! Shutting down...');
  console.error(err.name, err.message);
  shutdown(1);
});

process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION! Shutting down...');
  console.error(err.name, err.message);
  process.exit(1);
});

process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully.');
  shutdown(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received. Shutting down gracefully.');
  shutdown(0);
});

startServer();
