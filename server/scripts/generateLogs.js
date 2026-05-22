import fs from 'fs';
import path from 'path';

const outputPath = process.argv[2] || '../sample-logs/generated.log';
const totalLines = Number(process.argv[3] || 2000);
const methods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];
const paths = ['/api/users', '/api/users/12', '/api/login', '/api/orders', '/api/reports', '/checkout', '/health'];
const ips = ['192.168.1.42', '10.0.0.7', '172.16.4.20', '203.0.113.8'];
const statuses = [200, 200, 200, 201, 204, 301, 400, 401, 403, 404, 429, 500, 502, 503];

function pick(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function randomDate(index) {
  return new Date(Date.UTC(2024, 2, 15, 14, 0, index % 3600));
}

function formatTimestamp(date, variant) {
  if (variant === 'slash') return date.toISOString().slice(0, 19).replace('T', ' ').replaceAll('-', '/');
  if (variant === 'dash') return date.toUTCString().replace(/^\w+, /, '').replace(' GMT', '').replace(/^(\d{2}) (\w{3}) (\d{4})/, '$1-$2-$3');
  if (variant === 'epoch') return String(Math.floor(date.getTime() / 1000));
  return date.toISOString().replace('.000', '');
}

function duration() {
  const ms = Math.floor(20 + Math.random() * 1400);
  const variant = Math.random();
  if (variant < 0.65) return `${ms}ms`;
  if (variant < 0.85) return `${(ms / 1000).toFixed(3)}s`;
  return String(ms);
}

function standardLine(i) {
  const date = randomDate(i);
  const timestampVariant = Math.random() < 0.78 ? 'iso' : pick(['slash', 'dash', 'epoch']);
  const maybeStatus = Math.random() < 0.04 ? '-' : pick(statuses);
  const extra = Math.random() < 0.2 ? ' "Mozilla/5.0 Test Browser" "https://example.com/dashboard"' : '';
  const indent = Math.random() < 0.05 ? '  ' : '';
  return `${indent}${formatTimestamp(date, timestampVariant)} ${pick(ips)} ${pick(methods)} ${pick(paths)} ${maybeStatus} ${duration()}${extra}`;
}

function jsonLine(i) {
  return JSON.stringify({
    timestamp: randomDate(i).toISOString(),
    ip: pick(ips),
    method: pick(methods),
    path: pick(paths),
    status: pick(statuses),
    responseTime: duration(),
    userAgent: 'Synthetic JSON client'
  });
}

function malformedLine() {
  return pick([
    '',
    'partial write without enough fields',
    'Error: database timeout\n    at Query.run (/srv/app/db.js:22)',
    '2024-03-15T14:23:01Z GET only-two-fields',
    '{"message":"not an access log","level":"error"}',
    '%%%% totally broken line %%%%'
  ]);
}

const lines = [];
for (let i = 0; i < totalLines; i += 1) {
  const roll = Math.random();
  if (roll < 0.08) lines.push(malformedLine());
  else if (roll < 0.17) lines.push(jsonLine(i));
  else lines.push(standardLine(i));
}

const resolvedPath = path.resolve(process.cwd(), outputPath);
fs.mkdirSync(path.dirname(resolvedPath), { recursive: true });
fs.writeFileSync(resolvedPath, lines.join('\n'));
console.log(`Generated ${totalLines} lines at ${resolvedPath}`);
