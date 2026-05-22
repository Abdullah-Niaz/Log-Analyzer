import { parseTimestamp } from './time.js';
import { parseResponseTime } from './responseTime.js';
import { normalizeMethod, normalizePath, normalizeStatus } from './validators.js';

const ISO_PATTERN = '(?<iso>\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}Z)';
const SLASH_PATTERN = '(?<slash>\\d{4}\\/\\d{2}\\/\\d{2}\\s+\\d{2}:\\d{2}:\\d{2})';
const DASH_MON_PATTERN = '(?<dash>\\d{2}-[A-Za-z]{3}-\\d{4}\\s+\\d{2}:\\d{2}:\\d{2})';
const EPOCH_PATTERN = '(?<epoch>\\d{10})';

const textLogPattern = new RegExp(
  `^\\s*(?:${ISO_PATTERN}|${SLASH_PATTERN}|${DASH_MON_PATTERN}|${EPOCH_PATTERN})\\s+` +
    `(?<ip>\\S+)\\s+(?<method>\\S+)\\s+(?<path>\\S+)` +
    `(?:\\s+(?<status>\\d{3}|-))?` +
    `(?:\\s+(?<duration>\\d+(?:\\.\\d+)?(?:ms|s)?|-))?` +
    `(?<extra>.*)$`
);

export function parseTextLine(line, lineNumber) {
  const match = line.match(textLogPattern);
  if (!match?.groups) {
    return { ok: false, reason: 'unrecognized_text_format', lineNumber, raw: line };
  }

  const timestampRaw = match.groups.iso || match.groups.slash || match.groups.dash || match.groups.epoch;
  const timestamp = parseTimestamp(timestampRaw);
  const method = normalizeMethod(match.groups.method);
  const path = normalizePath(match.groups.path);
  const status = normalizeStatus(match.groups.status);
  const responseTime = parseResponseTime(match.groups.duration);

  const anomalies = [timestamp.anomaly, method.anomaly, path.anomaly, status.anomaly, responseTime.anomaly].filter(Boolean);

  return {
    ok: true,
    entry: {
      lineNumber,
      sourceFormat: 'text',
      timestamp: timestamp.value,
      ip: match.groups.ip,
      method: method.value,
      path: path.value,
      status: status.value,
      responseTimeMs: responseTime.ms,
      extra: match.groups.extra?.trim() || null,
      anomalies
    }
  };
}
