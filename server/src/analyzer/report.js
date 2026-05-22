function increment(map, key, amount = 1) {
  if (!key) return;
  map.set(key, (map.get(key) || 0) + amount);
}

function topFromMap(map, limit = 10) {
  return [...map.entries()]
    .map(([key, count]) => ({ key, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

function percentile(values, p) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const index = Math.ceil((p / 100) * sorted.length) - 1;
  return sorted[Math.max(0, Math.min(index, sorted.length - 1))];
}

export function buildReport(parseResult) {
  const statusCounts = new Map();
  const methodCounts = new Map();
  const ipCounts = new Map();
  const pathCounts = new Map();
  const anomalyCounts = new Map();
  const formatCounts = new Map();
  const endpointStats = new Map();
  const responseTimes = [];
  const slowestRequests = [];
  let errorCount = 0;

  for (const entry of parseResult.entries) {
    increment(formatCounts, entry.sourceFormat);
    increment(methodCounts, entry.method);
    increment(ipCounts, entry.ip);
    increment(pathCounts, entry.path);
    if (entry.status != null) increment(statusCounts, String(entry.status));
    for (const anomaly of entry.anomalies || []) increment(anomalyCounts, anomaly);

    if (entry.status >= 400) errorCount += 1;

    if (entry.responseTimeMs != null) {
      responseTimes.push(entry.responseTimeMs);
      slowestRequests.push({
        lineNumber: entry.lineNumber,
        method: entry.method,
        path: entry.path,
        status: entry.status,
        ip: entry.ip,
        responseTimeMs: entry.responseTimeMs
      });

      const endpointKey = `${entry.method || 'UNKNOWN'} ${entry.path || 'UNKNOWN'}`;
      const current = endpointStats.get(endpointKey) || {
        endpoint: endpointKey,
        count: 0,
        totalMs: 0,
        maxMs: 0,
        errors: 0
      };
      current.count += 1;
      current.totalMs += entry.responseTimeMs;
      current.maxMs = Math.max(current.maxMs, entry.responseTimeMs);
      if (entry.status >= 400) current.errors += 1;
      endpointStats.set(endpointKey, current);
    }
  }

  const slowestEndpoints = [...endpointStats.values()]
    .map((item) => ({
      ...item,
      avgMs: Math.round(item.totalMs / item.count),
      errorRate: item.count ? Number(((item.errors / item.count) * 100).toFixed(2)) : 0
    }))
    .sort((a, b) => b.avgMs - a.avgMs)
    .slice(0, 10);

  return {
    totals: {
      totalLines: parseResult.totalLines,
      parsedLines: parseResult.parsedLines,
      skippedLines: parseResult.skippedLines,
      parseSuccessRate: parseResult.totalLines
        ? Number(((parseResult.parsedLines / parseResult.totalLines) * 100).toFixed(2))
        : 0,
      errorCount,
      errorRate: parseResult.parsedLines ? Number(((errorCount / parseResult.parsedLines) * 100).toFixed(2)) : 0
    },
    latency: {
      count: responseTimes.length,
      minMs: responseTimes.length ? Math.min(...responseTimes) : null,
      maxMs: responseTimes.length ? Math.max(...responseTimes) : null,
      avgMs: responseTimes.length
        ? Math.round(responseTimes.reduce((sum, value) => sum + value, 0) / responseTimes.length)
        : null,
      p95Ms: percentile(responseTimes, 95),
      p99Ms: percentile(responseTimes, 99)
    },
    distributions: {
      statuses: topFromMap(statusCounts, 20),
      methods: topFromMap(methodCounts, 10),
      formats: topFromMap(formatCounts, 10),
      anomalies: topFromMap(anomalyCounts, 20)
    },
    top: {
      ips: topFromMap(ipCounts, 10),
      paths: topFromMap(pathCounts, 10),
      slowestRequests: slowestRequests.sort((a, b) => b.responseTimeMs - a.responseTimeMs).slice(0, 10),
      slowestEndpoints
    },
    malformedSamples: parseResult.malformedSamples.map((item) => ({
      lineNumber: item.lineNumber,
      reason: item.reason,
      raw: item.raw?.slice(0, 220) || ''
    }))
  };
}
