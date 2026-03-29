const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/', (_req, res) => {
  const rows = db.prepare(
    'SELECT * FROM search_history ORDER BY created_at DESC LIMIT 50'
  ).all();
  res.json(rows);
});

router.delete('/', (_req, res) => {
  db.prepare('DELETE FROM search_history').run();
  res.json({ success: true });
});

module.exports = router;
