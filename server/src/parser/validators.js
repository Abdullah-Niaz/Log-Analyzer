export const HTTP_METHODS = new Set(['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS']);

export function normalizeStatus(raw) {
  if (raw == null || raw === '-' || raw === '') return { value: null, anomaly: 'missing_status' };
  const status = Number(raw);
  if (!Number.isInteger(status) || status < 100 || status > 599) {
    return { value: null, anomaly: 'invalid_status' };
  }
  return { value: status, anomaly: null };
}

export function normalizeMethod(raw) {
  const method = String(raw || '').toUpperCase();
  if (!HTTP_METHODS.has(method)) return { value: method || null, anomaly: 'unknown_method' };
  return { value: method, anomaly: null };
}

export function normalizePath(raw) {
  if (!raw || raw === '-') return { value: null, anomaly: 'missing_path' };
  return { value: raw, anomaly: null };
}
