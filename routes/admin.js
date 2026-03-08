const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db');
const { verifyAdmin } = require('../middleware/auth');
const router = express.Router();

router.use(verifyAdmin);

// Get all users
router.get('/users', (req, res) => {
    db.all(`
        SELECT u.id, u.username, u.api_key, u.rate_limit, u.is_admin,
        IFNULL(GROUP_CONCAT(ac.api_endpoint), '') as endpoints
        FROM users u
        LEFT JOIN access_control ac ON u.id = ac.user_id
        GROUP BY u.id
    `, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Create new user & generate API key
router.post('/users', (req, res) => {
    const { username, rate_limit } = req.body;
    if (!username) return res.status(400).json({ error: 'Username is required' });

    const apiKey = uuidv4();
    const limit = rate_limit || 100; // Default 100

    db.run(`INSERT INTO users (username, api_key, rate_limit) VALUES (?, ?, ?)`, [username, apiKey, limit], function(err) {
        if (err) {
            if (err.message.includes('UNIQUE')) {
                return res.status(400).json({ error: 'Username already exists' });
            }
            return res.status(500).json({ error: err.message });
        }
        res.status(201).json({ id: this.lastID, username, api_key: apiKey, rate_limit: limit });
    });
});

// Assign API endpoint access
router.post('/users/:id/access', (req, res) => {
    const { id } = req.params;
    const { api_endpoint } = req.body; // e.g., '/ai/gpt-5'

    if (!api_endpoint) return res.status(400).json({ error: 'Endpoint is required' });

    db.run(`INSERT INTO access_control (user_id, api_endpoint) VALUES (?, ?)`, [id, api_endpoint], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ message: 'Access granted successfully' });
    });
});

// Remove API endpoint access
router.delete('/users/:id/access', (req, res) => {
    const { id } = req.params;
    const { api_endpoint } = req.body;

    db.run(`DELETE FROM access_control WHERE user_id = ? AND api_endpoint = ?`, [id, api_endpoint], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Access removed successfully' });
    });
});

// Update user rate limit
router.put('/users/:id/limit', (req, res) => {
    const { id } = req.params;
    const { rate_limit } = req.body;

    db.run(`UPDATE users SET rate_limit = ? WHERE id = ?`, [rate_limit, id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Rate limit updated successfully' });
    });
});

// Get user usage logs
router.get('/usage', (req, res) => {
    const today = new Date().toISOString().split('T')[0];
    db.all(`
        SELECT u.username, u.api_key, ul.hits, u.rate_limit 
        FROM usage_logs ul
        JOIN users u ON ul.user_id = u.id
        WHERE ul.date = ?
    `, [today], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

module.exports = router;
