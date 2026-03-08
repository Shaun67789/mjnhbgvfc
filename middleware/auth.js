const db = require('../db');

function authenticateAPI(req, res, next) {
    // API key can be in query parameter 'apikey' or header 'x-api-key'
    const apiKey = req.query.apikey || req.headers['x-api-key'];

    if (!apiKey) {
        return res.status(401).json({ error: 'Unauthorized: API Key is missing. Provide ?apikey=YOUR_KEY' });
    }

    const endpoint = req.path; // e.g. /ai/gpt-5
    const today = new Date().toISOString().split('T')[0];

    // 1. Verify API Key and check if user has access to this endpoint
    db.get(`
        SELECT u.id, u.username, u.rate_limit, u.is_admin, ac.api_endpoint 
        FROM users u
        LEFT JOIN access_control ac ON u.id = ac.user_id AND ac.api_endpoint = ?
        WHERE u.api_key = ?
    `, [endpoint, apiKey], (err, user) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Internal server error during authentication' });
        }

        if (!user) {
            return res.status(401).json({ error: 'Unauthorized: Invalid API Key' });
        }

        // If not admin, they must have explicit access to this endpoint
        if (!user.is_admin && !user.api_endpoint) {
            return res.status(403).json({ error: 'Forbidden: You do not have access to this API endpoint. Contact admin.' });
        }

        // 2. Check and update rate limits
        db.get(`SELECT hits FROM usage_logs WHERE user_id = ? AND date = ?`, [user.id, today], (err, log) => {
            if (err) return res.status(500).json({ error: 'Error checking rate limit' });

            const currentHits = log ? log.hits : 0;

            if (currentHits >= user.rate_limit) {
                return res.status(429).json({ error: 'Rate Limit Exceeded: You have reached your daily limit.' });
            }

            // Increment hits
            if (log) {
                db.run(`UPDATE usage_logs SET hits = hits + 1 WHERE id = ?`, [log.id]);
            } else {
                db.run(`INSERT INTO usage_logs (user_id, date, hits) VALUES (?, ?, 1)`, [user.id, today]);
            }

            // Attach user to request for downstream use
            req.user = user;
            next();
        });
    });
}

function verifyAdmin(req, res, next) {
    const password = req.headers['x-admin-password'];
    if (password === '2810') {
        next();
    } else {
        res.status(403).json({ error: 'Forbidden: Invalid Admin Password' });
    }
}

module.exports = { authenticateAPI, verifyAdmin };
