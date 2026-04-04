const express = require('express');
const router = express.Router();
const { spawn } = require('child_process');
const db = require('../db');

const YT_DLP = process.env.YT_DLP_PATH || '/opt/homebrew/bin/yt-dlp';

function formatDuration(seconds) {
  if (!seconds) return '';
  const s = Math.round(seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  return `${m}:${String(sec).padStart(2, '0')}`;
}

router.get('/', (req, res) => {
  const { q } = req.query;
  if (!q || !q.trim()) return res.status(400).json({ error: 'Query "q" is required' });

  let output = '';
  let error  = '';

  const proc = spawn(YT_DLP, [
    `ytsearch30:${q.trim()}`,
    '--dump-json',
    '--flat-playlist',
    '--no-playlist',
  ]);

  proc.stdout.on('data', d => { output += d.toString(); });
  proc.stderr.on('data', d => { error  += d.toString(); });

  proc.on('error', err => {
    res.status(500).json({ error: 'yt-dlp not available', details: err.message });
  });

  proc.on('close', code => {
    if (code !== 0) {
      console.error('[search] yt-dlp error:', error.slice(0, 300));
      return res.status(500).json({ error: 'Search failed', details: error.slice(0, 200) });
    }

    const videos = output.trim().split('\n')
      .filter(Boolean)
      .map(line => {
        try {
          const item = JSON.parse(line);
          if (!item.id) return null;
          const thumbnail =
            item.thumbnail ||
            (Array.isArray(item.thumbnails) && item.thumbnails.length
              ? item.thumbnails[item.thumbnails.length - 1].url
              : '');
          return {
            id: item.id,
            title: item.title || '',
            channel: item.uploader || item.channel || 'Unknown',
            thumbnail,
            duration: formatDuration(item.duration),
            views: item.view_count || 0,
            url: `https://www.youtube.com/watch?v=${item.id}`,
            publishedAt: item.upload_date
              ? item.upload_date.replace(/(\d{4})(\d{2})(\d{2})/, '$1-$2-$3')
              : '',
          };
        } catch (_) { return null; }
      })
      .filter(Boolean);

    try {
      db.prepare('INSERT INTO search_history (query, results_count) VALUES (?, ?)').run(q.trim(), videos.length);
    } catch (_) {}

    res.json({ videos, total: videos.length, query: q });
  });
});

module.exports = router;
