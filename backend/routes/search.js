const express = require('express');
const router = express.Router();
const YouTube = require('youtube-sr').default;
const db = require('../db');

router.get('/', async (req, res) => {
  const { q } = req.query;
  if (!q || !q.trim()) {
    return res.status(400).json({ error: 'Query parameter "q" is required' });
  }

  try {
    const results = await YouTube.search(q.trim(), { limit: 30, type: 'video', safeSearch: false });

    const videos = results.map(item => ({
      id: item.id,
      title: item.title,
      channel: item.channel?.name || 'Unknown',
      thumbnail: item.thumbnail?.url || item.thumbnail?.displayThumbnailURL?.() || '',
      duration: item.durationFormatted || '',
      views: item.views,
      url: `https://www.youtube.com/watch?v=${item.id}`,
      publishedAt: item.uploadedAt || ''
    }));

    // Save to search history
    db.prepare(
      'INSERT INTO search_history (query, results_count) VALUES (?, ?)'
    ).run(q.trim(), videos.length);

    res.json({ videos, total: videos.length, query: q });
  } catch (err) {
    console.error('Search error:', err.message);
    res.status(500).json({ error: 'Search failed', details: err.message });
  }
});

module.exports = router;
