import test from 'node:test';
import assert from 'node:assert/strict';
import { parseLine, parseLogContent } from '../src/parser/index.js';

const cases = [
  '2024-03-15T14:23:01Z 192.168.1.42 GET /api/users 200 142ms',
  '2024/03/15 14:23:01 10.0.0.7 POST /api/login 401 0.089s',
  '15-Mar-2024 14:23:01 10.0.0.7 GET /api/users/12 200 53',
  '1710512581 10.0.0.7 GET /api/orders - 120ms "Mozilla/5.0 Test Browser"',
  '{"timestamp":"2024-03-15T14:23:01Z","ip":"10.0.0.1","method":"GET","path":"/api/users","status":500,"responseTime":"1.4s"}'
];

test('parses supported text and json variants', () => {
  for (const [index, line] of cases.entries()) {
    const result = parseLine(line, index + 1);
    assert.equal(result.ok, true, line);
    assert.ok(result.entry.path);
  }
});

test('does not crash on malformed mixed content', () => {
  const result = parseLogContent(`${cases[0]}\nBROKEN LINE\n\n${cases[4]}`);
  assert.equal(result.parsedLines, 2);
  assert.equal(result.skippedLines, 2);
  assert.equal(result.malformedSamples.length, 2);
});

test('captures missing status as anomaly instead of dropping line', () => {
  const result = parseLine('2024-03-15T14:23:01Z 192.168.1.42 GET /api/users - 142ms', 1);
  assert.equal(result.ok, true);
  assert.equal(result.entry.status, null);
  assert.ok(result.entry.anomalies.includes('missing_status'));
});
