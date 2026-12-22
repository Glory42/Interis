import pino, { type LoggerOptions } from "pino";
import { env } from "../../infrastructure/config/env";

const isProduction = env.NODE_ENV === "production";
const isTest = env.NODE_ENV === "test";

const loggerOptions: LoggerOptions = {
  // Integration suites spin up the full app hundreds of times; request logs
  // drown out test results in CI and locally.
  level: isTest ? "silent" : isProduction ? "info" : "debug",
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "req.headers.set-cookie",
      "res.headers.set-cookie",
    ],
    remove: true,
  },
};

if (!isProduction && !isTest) {
  loggerOptions.transport = {
    target: "pino-pretty",
    options: {
      colorize: true,
      ignore: "pid,hostname",
      translateTime: "HH:MM:ss",
    },
  };
}

export const logger = pino(loggerOptions);
