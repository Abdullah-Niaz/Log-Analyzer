export function parseResponseTime(raw) {
  if (raw == null || raw === '-' || raw === '') {
    return { ms: null, anomaly: 'missing_response_time' };
  }

  const value = String(raw).trim().toLowerCase();
  const match = value.match(/^(\d+(?:\.\d+)?)(ms|s)?$/);
  if (!match) return { ms: null, anomaly: 'invalid_response_time' };

  const numeric = Number(match[1]);
  const unit = match[2] || 'ms';
  if (!Number.isFinite(numeric)) return { ms: null, anomaly: 'invalid_response_time' };

  return { ms: unit === 's' ? Math.round(numeric * 1000) : Math.round(numeric), anomaly: null };
}
