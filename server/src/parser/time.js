export function parseTimestamp(raw) {
  if (!raw || raw === '-') return { value: null, anomaly: 'missing_timestamp' };

  const trimmed = String(raw).trim();

  if (/^\d{10}$/.test(trimmed)) {
    const date = new Date(Number(trimmed) * 1000);
    return Number.isNaN(date.getTime())
      ? { value: null, anomaly: 'invalid_timestamp' }
      : { value: date.toISOString(), anomaly: null };
  }

  const candidates = [
    trimmed,
    trimmed.replace(/^([0-9]{4})\/([0-9]{2})\/([0-9]{2})\s/, '$1-$2-$3T') + (trimmed.includes('T') ? '' : 'Z'),
    normalizeDashMonth(trimmed)
  ].filter(Boolean);

  for (const candidate of candidates) {
    const date = new Date(candidate);
    if (!Number.isNaN(date.getTime())) return { value: date.toISOString(), anomaly: null };
  }

  return { value: null, anomaly: 'invalid_timestamp' };
}

function normalizeDashMonth(value) {
  const match = value.match(/^(\d{2})-([A-Za-z]{3})-(\d{4})\s+(\d{2}:\d{2}:\d{2})$/);
  if (!match) return null;
  const [, day, mon, year, time] = match;
  return `${day} ${mon} ${year} ${time} UTC`;
}
