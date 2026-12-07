import "server-only";

type LogLevel = "info" | "warn" | "error";

type LogEvent =
  | "AUTH_FAILURE"
  | "REGISTRATION_FAILURE"
  | "RATE_LIMIT_EXCEEDED"
  | "BOOKING_FAILURE"
  | "CHECK_IN_FAILURE"
  | "DATABASE_FAILURE";

export const logger = (level: LogLevel, event: LogEvent) => {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    event,
    application: "Eventora",
  };

  switch (level) {
    case "info":
      console.info(JSON.stringify(entry));
      break;

    case "warn":
      console.warn(JSON.stringify(entry));
      break;

    case "error":
      console.error(JSON.stringify(entry));
      break;
  }
};
