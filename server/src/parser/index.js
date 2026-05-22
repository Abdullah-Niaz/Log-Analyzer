import { parseJsonLine } from './jsonParser.js';
import { parseTextLine } from './textParser.js';

export function parseLine(line, lineNumber) {
  if (!line || !line.trim()) {
    return { ok: false, reason: 'blank_line', lineNumber, raw: line };
  }

  const trimmed = line.trim();
  if (trimmed.startsWith('{')) {
    const jsonResult = parseJsonLine(trimmed, lineNumber);
    if (jsonResult.ok) return jsonResult;
  }

  return parseTextLine(line, lineNumber);
}

export function parseLogContent(content) {
  const lines = content.split(/\r?\n/);
  const entries = [];
  const malformed = [];

  lines.forEach((line, index) => {
    const result = parseLine(line, index + 1);
    if (result.ok) entries.push(result.entry);
    else if (malformed.length < 25) malformed.push(result);
  });

  return {
    totalLines: lines.length,
    parsedLines: entries.length,
    skippedLines: lines.length - entries.length,
    entries,
    malformedSamples: malformed
  };
}
