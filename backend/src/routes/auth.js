const express = require('express');
const axios = require('axios');
const router = express.Router();

const INSTAGRAM_AUTH_URL = 'https://api.instagram.com/oauth/authorize';
const INSTAGRAM_TOKEN_URL = 'https://api.instagram.com/oauth/access_token';
const INSTAGRAM_GRAPH_URL = 'https://graph.instagram.com';

// Step 1: Redirect user to Instagram OAuth
router.get('/instagram', (req, res) => {
  const params = new URLSearchParams({
    client_id: process.env.INSTAGRAM_CLIENT_ID,
    redirect_uri: process.env.REDIRECT_URI,
    scope: 'user_profile,user_media',
    response_type: 'code',
  });
  res.redirect(`${INSTAGRAM_AUTH_URL}?${params}`);
});

// Step 2: Handle OAuth callback
router.get('/callback', async (req, res) => {
  const { code, error } = req.query;
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

  if (error) {
    return res.redirect(`${frontendUrl}/?error=access_denied`);
  }

  try {
    // Exchange code for access token
    const formData = new URLSearchParams({
      client_id: process.env.INSTAGRAM_CLIENT_ID,
      client_secret: process.env.INSTAGRAM_CLIENT_SECRET,
      grant_type: 'authorization_code',
      redirect_uri: process.env.REDIRECT_URI,
      code,
    });

    const tokenResponse = await axios.post(INSTAGRAM_TOKEN_URL, formData.toString(), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });

    const { access_token, user_id } = tokenResponse.data;

    // Fetch basic user info
    const userResponse = await axios.get(
      `${INSTAGRAM_GRAPH_URL}/${user_id}?fields=id,username,account_type,media_count&access_token=${access_token}`
    );

    req.session.user = {
      id: userResponse.data.id,
      username: userResponse.data.username,
      accountType: userResponse.data.account_type,
      mediaCount: userResponse.data.media_count,
      accessToken: access_token,
    };

    res.redirect(`${frontendUrl}/dashboard`);
  } catch (err) {
    console.error('OAuth error:', err.response?.data || err.message);
    res.redirect(`${frontendUrl}/?error=auth_failed`);
  }
});

// GET /api/auth/me – return current session user
router.get('/me', (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  const { accessToken, ...safeUser } = req.session.user;
  res.json(safeUser);
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  req.session.destroy();
  res.json({ success: true });
});

// Demo login (no real Instagram credentials needed)
router.post('/demo', (req, res) => {
  req.session.user = {
    id: 'demo_user',
    username: req.body.username || 'demo_user',
    accountType: 'PERSONAL',
    mediaCount: 48,
    isDemo: true,
  };
  res.json({ success: true, user: req.session.user });
});

module.exports = router;
