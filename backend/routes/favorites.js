const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../db');

router.get('/', (_req, res) => {
  const rows = db.prepare('SELECT * FROM favorites ORDER BY created_at DESC').all();
  res.json(rows);
});

router.post('/', (req, res) => {
  const { videoId, title, channel, thumbnail, duration, url } = req.body;
  if (!videoId || !title || !url) {
    return res.status(400).json({ error: 'videoId, title and url are required' });
  }

  const existing = db.prepare('SELECT id FROM favorites WHERE video_id=?').get(videoId);
  if (existing) return res.status(409).json({ error: 'Already in favorites', id: existing.id });

  const id = uuidv4();
  db.prepare(`
    INSERT INTO favorites (id, video_id, title, channel, thumbnail, duration, url)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, videoId, title, channel || '', thumbnail || '', duration || '', url);

  res.status(201).json({ id, success: true });
});

router.delete('/:id', (req, res) => {
  const row = db.prepare('SELECT id FROM favorites WHERE id=?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Favorite not found' });
  db.prepare('DELETE FROM favorites WHERE id=?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
