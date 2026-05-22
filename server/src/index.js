import express from 'express';
import cors from 'cors';
import analyzeRouter from './routes/analyze.js';

const app = express();
const port = process.env.PORT || 4000;

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'mern-log-analyzer-api' });
});

app.use('/api', analyzeRouter);

app.use((err, _req, res, _next) => {
  if (err?.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ message: 'File is too large. Maximum supported upload is 25 MB.' });
  }
  console.error(err);
  return res.status(500).json({ message: 'Unexpected server error while analyzing the log file.' });
});

app.listen(port, () => {
  console.log(`Log analyzer API listening on http://localhost:${port}`);
});
