const { Queue } = require('bullmq');
const config = require('../../config/env');
const { getRedisConnection } = require('./redis');

const ALERT_EVALUATION_QUEUE = 'alert-evaluation';

let alertEvaluationQueue;
let hasLoggedQueueError = false;

const getAlertEvaluationQueue = () => {
  if (!alertEvaluationQueue) {
    alertEvaluationQueue = new Queue(ALERT_EVALUATION_QUEUE, {
      connection: getRedisConnection(),
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 1000,
        },
        removeOnComplete: 500,
        removeOnFail: 1000,
      },
    });

    alertEvaluationQueue.on('error', (error) => {
      if (hasLoggedQueueError) {
        return;
      }

      hasLoggedQueueError = true;
      const message = `Alert evaluation queue unavailable: ${error.message}`;
      if (config.isProduction) {
        console.error(message);
      } else {
        console.warn(message);
      }
    });
  }

  return alertEvaluationQueue;
};

const closeQueues = async () => {
  if (alertEvaluationQueue) {
    await alertEvaluationQueue.close();
    alertEvaluationQueue = null;
    hasLoggedQueueError = false;
  }
};

module.exports = {
  ALERT_EVALUATION_QUEUE,
  getAlertEvaluationQueue,
  closeQueues,
};
