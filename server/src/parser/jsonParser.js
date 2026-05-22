import { parseTimestamp } from './time.js';
import { parseResponseTime } from './responseTime.js';
import { normalizeMethod, normalizePath, normalizeStatus } from './validators.js';

export function parseJsonLine(line, lineNumber) {
  let obj;
  try {
    obj = JSON.parse(line);
  } catch {
    return { ok: false, reason: 'not_json', lineNumber, raw: line };
  }

  const timestampRaw = obj.timestamp ?? obj.time ?? obj.ts ?? obj.date;
  const ipRaw = obj.ip ?? obj.remoteAddress ?? obj.remote_addr ?? obj.clientIp;
  const methodRaw = obj.method ?? obj.httpMethod ?? obj.verb;
  const pathRaw = obj.path ?? obj.url ?? obj.route ?? obj.endpoint;
  const statusRaw = obj.status ?? obj.statusCode ?? obj.code;
  const durationRaw = obj.responseTime ?? obj.response_time ?? obj.duration ?? obj.latency;

  const timestamp = parseTimestamp(timestampRaw);
  const method = normalizeMethod(methodRaw);
  const path = normalizePath(pathRaw);
  const status = normalizeStatus(statusRaw);
  const responseTime = parseResponseTime(durationRaw);

  const anomalies = [
    timestamp.anomaly,
    ipRaw ? null : 'missing_ip',
    method.anomaly,
    path.anomaly,
    status.anomaly,
    responseTime.anomaly
  ].filter(Boolean);

  if (!method.value && !path.value && !status.value) {
    return { ok: false, reason: 'json_missing_core_fields', lineNumber, raw: line };
  }

  return {
    ok: true,
    entry: {
      lineNumber,
      sourceFormat: 'json',
      timestamp: timestamp.value,
      ip: ipRaw || null,
      method: method.value,
      path: path.value,
      status: status.value,
      responseTimeMs: responseTime.ms,
      extra: obj.userAgent || obj.referrer || null,
      anomalies
    }
  };
}
