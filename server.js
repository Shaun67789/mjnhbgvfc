const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const db = require('./db');

// Routes
const apiRoutes = require('./routes/api');
const adminRoutes = require('./routes/admin');

// Middleware
const { authenticateAPI } = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware Setup
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Public Endpoints
app.get('/endpoints.txt', (req, res) => {
    res.sendFile(path.join(__dirname, 'endpoints.txt'));
});

// User Login (Frontend Portal)
// Allows a user to log in with their name and get their API key & access info.
app.post('/api/login', (req, res) => {
    const { username } = req.body;
    if (!username) return res.status(400).json({ error: 'Username required' });

    db.get('SELECT id, username, api_key, rate_limit, is_admin FROM users WHERE username = ?', [username], (err, user) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        if (!user) return res.status(404).json({ error: 'User not found. Ask admin to create your account.' });

        const query = user.is_admin ? 
            `SELECT 'all' as api_endpoint` : 
            `SELECT api_endpoint FROM access_control WHERE user_id = ?`;

        db.all(query, user.is_admin ? [] : [user.id], (err, endpoints) => {
            if (err) return res.status(500).json({ error: 'Error fetching endpoints' });

            const today = new Date().toISOString().split('T')[0];
            db.get(`SELECT hits FROM usage_logs WHERE user_id = ? AND date = ?`, [user.id, today], (err, log) => {
                const hits = log ? log.hits : 0;
                res.json({
                    username: user.username,
                    api_key: user.api_key,
                    rate_limit: user.rate_limit,
                    is_admin: !!user.is_admin,
                    hits_today: hits,
                    endpoints: endpoints.map(e => e.api_endpoint)
                });
            });
        });
    });
});

// Protected API Routes (Requires ?apikey=...)
app.use('/api', authenticateAPI, apiRoutes);

// Protected Admin Routes (Requires Admin Password Header)
app.use('/api/admin', adminRoutes);

// Generate endpoints.txt
function generateEndpointsFile() {
    // List of known endpoints exposed by the API
    const endpointsList = [
        '[ GET ] /api/ai/gpt-5?text={prompt}  (GPT-5 Clone)',
        '[ GET ] /api/ai/gemimage?prompt={prompt}&aspect_ratio={1:1} (Imagen AI)',
        '[ GET ] /api/search/youtube?q={query} (YouTube Search)',
        '[ GET ] /api/search/pinterest?q={query} (Pinterest Search)',
        '[ GET ] /api/dl/youtube?url={url} (YouTube Downloader)',
        '[ GET ] /api/dl/instagram?url={url} (Instagram Downloader)',
        '[ GET ] /api/dl/tiktok?url={url} (TikTok Downloader)',
        '[ GET ] /api/dl/facebook?url={url} (Facebook Downloader)',
        '[ GET ] /api/dl/pinterest?url={url} (Pinterest Downloader)',
        '[ GET ] /api/dl/universal?url={url} (Universal Downloader)',
        '[ GET ] /api/dl/twitter?url={url} (Twitter/X Downloader)',
        '[ GET ] /api/service/add?url={url}&interval={5} (Service Keeper Add)',
        '[ GET ] /api/service/delete?url={url} (Service Keeper Delete)',
        '[ GET ] /api/search/google?q={query} (Google Search)',
        '[ GET ] /api/search/spotify?q={query} (Spotify Search)',
        '[ GET ] /api/dl/spotify?url={url} (Spotify Downloader)',
        '[ GET ] /api/dl/mediafire?url={url} (Mediafire Downloader)',
        '[ GET ] /api/dl/gdrive?url={url} (Google Drive Downloader)',
        '[ GET ] /api/tools/shorturl?url={url} (URL Shortener)',
        '[ GET ] /api/tools/translate?text={text}&to={lang} (Translate Tool)',
        '[ GET ] /api/tools/joke (Random Joke)',
        '[ GET ] /api/tools/fact (Random Fact)',
        '[ GET ] /api/tools/time?area={Europe}&location={London} (World Time)',
        '[ GET ] /api/tools/crypto?coin={bitcoin}&currency={usd} (Crypto Prices)',
        '[ GET ] /api/tools/weather?city={London} (Weather Info)',
        '[ GET ] /api/tools/github?username={user} (GitHub User)',
        '[ GET ] /api/tools/ip?ip={8.8.8.8} (IP Lookup)'
    ];

    const content = `=== API Server Endpoints ===\n\nNote: All endpoints require authentication via '?apikey=YOUR_KEY' or header 'x-api-key: YOUR_KEY'\n\n${endpointsList.join('\n')}\n`;
    fs.writeFileSync(path.join(__dirname, 'endpoints.txt'), content, 'utf8');
    console.log('endpoints.txt generated successfully.');
}

// Start Server
app.listen(PORT, () => {
    generateEndpointsFile();
    console.log(`Server running on http://localhost:${PORT}`);
});
