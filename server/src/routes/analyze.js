import express from 'express';
import multer from 'multer';
import { parseLogContent } from '../parser/index.js';
import { buildReport } from '../analyzer/report.js';

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 }
});

router.post('/analyze', upload.single('logFile'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'Upload a log file using the logFile form field.' });
  }

  const content = req.file.buffer.toString('utf8');
  const parsed = parseLogContent(content);
  const report = buildReport(parsed);

  return res.json({
    fileName: req.file.originalname,
    analyzedAt: new Date().toISOString(),
    report
  });
});

export default router;
