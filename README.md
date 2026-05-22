# MERN Log Analyzer

A production-minded MERN stack log analyzer for messy server logs. It accepts uploaded log files, parses standard text lines and JSON log lines, handles malformed input safely, and presents useful on-call metrics in a React dashboard.

## What it analyzes

The analyzer reports:

- Total parsed lines versus malformed or skipped lines
- Status-code distribution
- Error rate
- Slowest requests
- Slowest endpoints by average response time
- Most active IP addresses
- Format anomalies such as missing statuses, unknown methods, missing response times, and invalid timestamps
- Sample malformed lines for debugging without flooding the UI

## Tech stack

- Frontend: React, Vite, Tailwind CSS, Recharts
- Backend: Node.js, Express, Multer
- Optional database: MongoDB-ready project shape, but analysis runs in-memory because evaluator log files are transient inputs
- Testing: Node test runner

## Run locally on a fresh machine

```bash
npm run install:all
npm run dev
```

Open:

```bash
http://localhost:5173
```

The API runs on:

```bash
http://localhost:4000
```

## Generate representative test data

```bash
npm run generate
```

This creates:

```bash
sample-logs/generated.log
```

Then upload that file in the dashboard.

You can also generate a custom number of lines:

```bash
node server/scripts/generateLogs.js sample-logs/custom.log 50000
```

## Run backend parser tests

```bash
npm run test
```

## API usage without UI

```bash
curl -F "logFile=@sample-logs/generated.log" http://localhost:4000/api/analyze
```

## Project structure

```txt
client/                 React dashboard
server/src/parser/      Robust log parsing logic
server/src/analyzer/    Aggregation and report generation
server/src/routes/      Express upload endpoint
server/scripts/         Test log generator
sample-logs/            Generated local logs
ANSWERS.md              Assessment answers
README.md               Run instructions
```

## Notes for reviewers

The parser is intentionally defensive. It tries JSON first, then text formats. Bad lines are counted and sampled instead of crashing the process. Extra fields after the known log fields are preserved as metadata so user agents and referrers do not break parsing.
