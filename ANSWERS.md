# Assessment Answers

## 1. How to run

Install dependencies and start both apps:

```bash
npm run install:all
npm run dev
```

Open the dashboard at:

```bash
http://localhost:5173
```

Generate representative logs:

```bash
npm run generate
```

Run parser tests:

```bash
npm run test
```

Use the API directly:

```bash
curl -F "logFile=@sample-logs/generated.log" http://localhost:4000/api/analyze
```

## 2. Stack choice

I chose the MERN stack because it fits a full-stack assessment while still letting the core engineering problem stay focused on parsing, validation, and reporting. Node.js is strong for streaming text files and building small APIs. Express keeps the backend simple. React makes it easy to turn raw analysis into a useful dashboard for someone on call.

A worse choice would have been a React-only app that parses everything in the browser. That would work for small demo files, but it is weaker for large logs, harder to protect from memory issues, and less representative of real operational tooling. Another worse choice would have been forcing MongoDB into the critical path for every uploaded log. These evaluator files are temporary inputs, so in-memory analysis is simpler, faster, and easier to reason about. MongoDB could be added later for saved reports or team history.

## 3. One real edge case

The parser handles lines with extra quoted fields that contain spaces, such as user agents and referrers. This is handled in `server/src/parser/textParser.js` lines 10 to 15, where the regex captures known fields first and leaves the rest of the line in the `extra` group. Line 44 then stores that tail as `extra`.

Without this handling, a naive `line.split(" ")` parser would treat every word inside a quoted user agent as a separate field. That would shift indexes, corrupt the status or response-time parsing, and either produce wrong metrics or crash on real logs.

## 4. AI usage

I used ChatGPT to help plan the project architecture, identify edge cases from the assessment prompt, and draft initial README and ANSWERS content. I asked it to focus on robustness rather than a CRUD-style app.

One thing I changed from the AI output was the decision to avoid making MongoDB mandatory. A generic MERN answer often adds MongoDB by default, but for this assessment the primary input is a one-off uploaded file. I kept the app MongoDB-ready in structure, but made the analyzer run in-memory so it is easier for reviewers to run and less fragile during evaluation.

## 5. Honest gap

The biggest gap is that the dashboard currently analyzes one uploaded file at a time and does not persist historical reports. With another day, I would add MongoDB persistence for saved analyses, report comparison, and trend detection across deploys. I would also add streaming progress updates for very large files so users can see analysis progress before completion.
