import pino, { type LoggerOptions } from "pino";
import { env } from "../../infrastructure/config/env";

const isProduction = env.NODE_ENV === "production";

const loggerOptions: LoggerOptions = {
  level: isProduction ? "info" : "debug",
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

if (!isProduction) {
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
