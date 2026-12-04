const REDACT_KEYS = new Set([
  "password",
  "passwordHash",
  "token",
  "tokenHash",
  "cookie",
  "cookies",
  "secret",
  "apiKey",
  "authorization",
  "STORAGE_SECRET_ACCESS_KEY",
  "BETA_GATEWAY_API_KEY",
  "EMAIL_PROVIDER_API_KEY",
  "MONGODB_URI",
]);

export function redactMeta(obj: unknown): unknown {
  if (!obj || typeof obj !== "object") return obj;
  if (Array.isArray(obj)) return obj.map(redactMeta);
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    if (REDACT_KEYS.has(k) || /password|token|secret|cookie|key/i.test(k)) {
      out[k] = "[REDACTED]";
    } else if (v && typeof v === "object") {
      out[k] = redactMeta(v);
    } else {
      out[k] = v;
    }
  }
  return out;
}

type LogLevel = "debug" | "info" | "warn" | "error";

const LEVEL_RANK: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

function shouldLog(level: LogLevel): boolean {
  const configured = (process.env.LOG_LEVEL || "info").toLowerCase() as LogLevel;
  const threshold = LEVEL_RANK[configured] ?? LEVEL_RANK.info;
  return LEVEL_RANK[level] >= threshold;
}

export const logger = {
  debug(message: string, meta?: Record<string, unknown>) {
    if (shouldLog("debug")) {
      console.debug(JSON.stringify({ level: "debug", message, meta: redactMeta(meta), ts: new Date().toISOString() }));
    }
  },
  info(message: string, meta?: Record<string, unknown>) {
    if (shouldLog("info")) {
      console.info(JSON.stringify({ level: "info", message, meta: redactMeta(meta), ts: new Date().toISOString() }));
    }
  },
  warn(message: string, meta?: Record<string, unknown>) {
    if (shouldLog("warn")) {
      console.warn(JSON.stringify({ level: "warn", message, meta: redactMeta(meta), ts: new Date().toISOString() }));
    }
  },
  error(message: string, meta?: Record<string, unknown>) {
    if (shouldLog("error")) {
      console.error(JSON.stringify({ level: "error", message, meta: redactMeta(meta), ts: new Date().toISOString() }));
    }
  },
};
