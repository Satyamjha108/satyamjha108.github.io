/**
 * Structured client-side telemetry logger & AbortController timeout fetch wrapper.
 * Zero PII and zero external analytics beacons.
 */

const LOG_BUFFER_LIMIT = 80;
const events = [];

function randomTraceId() {
  const bytes = new Uint8Array(6);
  if (window.crypto && window.crypto.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function logEvent(level, event, detail = {}) {
  const entry = {
    ts: new Date().toISOString(),
    level,
    event,
    traceId: detail.traceId || randomTraceId(),
    detail,
  };
  events.push(entry);
  if (events.length > LOG_BUFFER_LIMIT) {
    events.shift();
  }
  window.__portfolioLog = events;
  return entry;
}

export async function fetchJsonWithTimeout(url, timeoutMs = 5000) {
  const controller = new AbortController();
  const started = performance.now();
  const traceId = randomTraceId();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    const latencyMs = Math.round(performance.now() - started);
    logEvent("info", "fetch.ok", { url, latencyMs, traceId });
    return { data, latencyMs };
  } catch (err) {
    const latencyMs = Math.round(performance.now() - started);
    logEvent("warn", "fetch.error", {
      url,
      latencyMs,
      traceId,
      message: err instanceof Error ? err.message : "unknown error",
    });
    throw err;
  } finally {
    window.clearTimeout(timer);
  }
}
