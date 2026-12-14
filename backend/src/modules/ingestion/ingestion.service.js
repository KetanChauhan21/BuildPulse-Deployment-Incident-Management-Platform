const config = require('../../config/env');
const ApiError = require('../../common/utils/ApiError');
const LogEvent = require('../../models/LogEvent.model');
const { findValidApiKey } = require('../apiKeys/apiKey.service');
const { getAlertEvaluationQueue } = require('../../common/services/queues');
const { evaluateLogEvent } = require('../../jobs/alertEvaluation.service');

const QUEUE_ADD_TIMEOUT_MS = 2000;

const withTimeout = (promise, timeoutMs, message) => Promise.race([
  promise,
  new Promise((_, reject) => {
    globalThis.setTimeout(() => reject(new Error(message)), timeoutMs);
  }),
]);

const scheduleAlertEvaluation = async (logEvent) => {
  if (config.isTest || config.useSyncAlertEvaluation) {
    await evaluateLogEvent(logEvent._id);
    return;
  }

  try {
    await withTimeout(
      getAlertEvaluationQueue().add('evaluate-log-event', {
        logEventId: logEvent._id.toString(),
      }),
      QUEUE_ADD_TIMEOUT_MS,
      'Timed out while enqueueing alert evaluation job'
    );
  } catch (error) {
    if (config.isProduction) {
      throw new ApiError(503, 'Alert evaluation queue is unavailable');
    }

    console.warn(
      `Redis queue unavailable; evaluating log event ${logEvent._id} synchronously: ${error.message}`
    );
    await evaluateLogEvent(logEvent._id);
  }
};

const ingestEvent = async (rawApiKey, payload) => {
  const apiKey = await findValidApiKey(rawApiKey);

  const logEvent = await LogEvent.create({
    organization: apiKey.organization,
    service: apiKey.service,
    apiKey: apiKey._id,
    level: payload.level,
    message: payload.message,
    source: payload.source,
    timestamp: payload.timestamp || new Date(),
    metadata: payload.metadata,
    requestId: payload.requestId,
  });

  await scheduleAlertEvaluation(logEvent);

  return logEvent;
};

module.exports = {
  scheduleAlertEvaluation,
  ingestEvent,
};
