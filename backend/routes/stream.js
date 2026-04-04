const express = require('express');
const router = express.Router();
const { spawn } = require('child_process');

const YT_DLP = process.env.YT_DLP_PATH || '/opt/homebrew/bin/yt-dlp';

// GET /api/stream/:videoId
// Redirects to the direct YouTube CDN audio URL (the browser fetches it directly,
// supports seeking and Content-Length just like the YouTube web player does)
router.get('/:videoId', (req, res) => {
  const { videoId } = req.params;
  if (!videoId) return res.status(400).json({ error: 'videoId required' });

  const url = `https://www.youtube.com/watch?v=${videoId}`;
  let output = '';
  let errorOutput = '';

  const proc = spawn(YT_DLP, [
    '-f', 'bestaudio[ext=m4a]/bestaudio[ext=webm]/bestaudio',
    '--no-playlist',
    '--print', 'url',
    url,
  ]);

  proc.stdout.on('data', d => { output += d.toString(); });
  proc.stderr.on('data', d => { errorOutput += d.toString(); });

  proc.on('error', err => {
    res.status(500).json({ error: 'yt-dlp unavailable', details: err.message });
  });

  proc.on('close', code => {
    const cdnUrl = output.trim();
    if (code !== 0 || !cdnUrl) {
      console.error('[stream] yt-dlp failed:', errorOutput.slice(0, 200));
      return res.status(500).json({ error: 'Failed to get stream URL' });
    }
    // 302 redirect: browser fetches the CDN URL directly (seekable, full duration)
    res.redirect(302, cdnUrl);
  });
});

module.exports = router;
