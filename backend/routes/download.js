const express = require('express');
const router = express.Router();
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const db = require('../db');

const DOWNLOADS_DIR = path.join(__dirname, '..', 'downloads');
const YT_DLP = process.env.YT_DLP_PATH || '/opt/homebrew/bin/yt-dlp';
const FFMPEG_DIR = process.env.FFMPEG_DIR || '/opt/homebrew/bin';

// Start a download
router.post('/', (req, res) => {
  const { videoId, title, channel, thumbnail, duration, format = 'mp3' } = req.body;
  if (!videoId || !title) {
    return res.status(400).json({ error: 'videoId and title are required' });
  }

  const id = uuidv4();
  const url = `https://www.youtube.com/watch?v=${videoId}`;
  const safeTitle = title.replace(/[^\w\s\-\(\)]/g, '').trim().substring(0, 100);

  db.prepare(`
    INSERT INTO downloads (id, video_id, title, channel, thumbnail, duration, format, status, progress)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', 0)
  `).run(id, videoId, title, channel || '', thumbnail || '', duration || '', format);

  res.json({ id, status: 'pending' });

  // Start download async
  startDownload(id, url, safeTitle, format, thumbnail, req.io);
});

function startDownload(id, url, safeTitle, format, thumbnail, io) {
  db.prepare("UPDATE downloads SET status='downloading', progress=0 WHERE id=?").run(id);
  io.emit('download:start', { id });

  const outputTemplate = path.join(DOWNLOADS_DIR, `${safeTitle}_${id.split('-')[0]}.%(ext)s`);

  let args;
  if (format === 'mp3') {
    args = [
      url,
      '--extract-audio',
      '--audio-format', 'mp3',
      '--audio-quality', '0',
      '--output', outputTemplate,
      '--newline',
      '--no-playlist',
      '--embed-thumbnail',
      '--add-metadata',
      '--ffmpeg-location', FFMPEG_DIR,
    ];
  } else {
    args = [
      url,
      '-f', 'bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best',
      '--output', outputTemplate,
      '--newline',
      '--no-playlist',
      '--merge-output-format', 'mp4',
      '--ffmpeg-location', FFMPEG_DIR,
    ];
  }

  const proc = spawn(YT_DLP, args);
  let lastProgress = 0;

  proc.stdout.on('data', (data) => {
    const text = data.toString();
    const match = text.match(/(\d+\.?\d*)%/);
    if (match) {
      const progress = Math.floor(parseFloat(match[1]));
      if (progress !== lastProgress) {
        lastProgress = progress;
        db.prepare("UPDATE downloads SET progress=? WHERE id=?").run(progress, id);
        io.emit('download:progress', { id, progress });
      }
    }
  });

  proc.stderr.on('data', (data) => {
    console.error(`[yt-dlp] ${data.toString().trim()}`);
  });

  proc.on('close', (code) => {
    if (code === 0) {
      // Find the actual output file
      const ext = format === 'mp3' ? 'mp3' : 'mp4';
      const prefix = path.join(DOWNLOADS_DIR, `${safeTitle}_${id.split('-')[0]}`);
      const filePath = `${prefix}.${ext}`;

      let fileSize = 0;
      try {
        fileSize = fs.statSync(filePath).size;
      } catch (_) {
        // File might have slightly different name, try to find it
        const files = fs.readdirSync(DOWNLOADS_DIR);
        const found = files.find(f => f.includes(id.split('-')[0]));
        if (found) {
          try { fileSize = fs.statSync(path.join(DOWNLOADS_DIR, found)).size; } catch (_) {}
        }
      }

      db.prepare(`
        UPDATE downloads SET status='completed', progress=100, file_path=?, file_size=?, completed_at=CURRENT_TIMESTAMP WHERE id=?
      `).run(filePath, fileSize, id);

      io.emit('download:complete', { id, progress: 100 });
    } else {
      db.prepare("UPDATE downloads SET status='error', error=? WHERE id=?")
        .run(`Process exited with code ${code}`, id);
      io.emit('download:error', { id, error: `Process exited with code ${code}` });
    }
  });

  proc.on('error', (err) => {
    db.prepare("UPDATE downloads SET status='error', error=? WHERE id=?").run(err.message, id);
    io.emit('download:error', { id, error: err.message });
  });
}

// Get all downloads
router.get('/', (_req, res) => {
  const rows = db.prepare('SELECT * FROM downloads ORDER BY created_at DESC').all();
  res.json(rows);
});

// Get single download status
router.get('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM downloads WHERE id=?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Download not found' });
  res.json(row);
});

// Delete a download record (and optionally the file)
router.delete('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM downloads WHERE id=?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Download not found' });

  if (req.query.deleteFile === 'true' && row.file_path) {
    try { fs.unlinkSync(row.file_path); } catch (_) {}
  }
  db.prepare('DELETE FROM downloads WHERE id=?').run(req.params.id);
  res.json({ success: true });
});

// Serve a file for download
router.get('/:id/file', (req, res) => {
  const row = db.prepare('SELECT * FROM downloads WHERE id=?').get(req.params.id);
  if (!row || row.status !== 'completed' || !row.file_path) {
    return res.status(404).json({ error: 'File not ready or not found' });
  }
  if (!fs.existsSync(row.file_path)) {
    return res.status(404).json({ error: 'File not found on disk' });
  }
  res.download(row.file_path);
});

module.exports = router;
