const express = require('express');
const axios = require('axios');
const { analyzeMedia, generateDemoData, CATEGORIES, GLOBAL_DISTRIBUTION } = require('../services/analyzerService');
const router = express.Router();

const INSTAGRAM_GRAPH_URL = 'https://graph.instagram.com';

// GET /api/analyze/me – analyze the logged-in user's media
router.get('/me', async (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  const { user } = req.session;

  // Demo mode: return generated data
  if (user.isDemo) {
    const result = generateDemoData(user.username);
    return res.json({
      user: { username: user.username, mediaCount: user.mediaCount, isDemo: true },
      ...result,
    });
  }

  try {
    // Fetch user's media from Instagram Graph API
    const fields = 'id,caption,media_type,timestamp';
    const mediaResponse = await axios.get(
      `${INSTAGRAM_GRAPH_URL}/me/media?fields=${fields}&limit=50&access_token=${user.accessToken}`
    );

    const mediaItems = mediaResponse.data.data || [];
    const result = analyzeMedia(mediaItems);

    res.json({
      user: {
        username: user.username,
        mediaCount: user.mediaCount,
        analyzedCount: mediaItems.length,
      },
      ...result,
    });
  } catch (err) {
    console.error('Instagram API error:', err.response?.data || err.message);
    res.status(500).json({ error: 'Failed to fetch Instagram data' });
  }
});

// GET /api/analyze/global – return global distribution constants
router.get('/global', (req, res) => {
  const categories = Object.entries(CATEGORIES).map(([key, cat]) => ({
    key,
    label: cat.label,
    labelEn: cat.labelEn,
    color: cat.color,
    globalPct: GLOBAL_DISTRIBUTION[key] || 0,
  })).sort((a, b) => b.globalPct - a.globalPct);

  res.json({ categories });
});

module.exports = router;
