const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        
        // Create tables if they don't exist
        db.serialize(() => {
            // Users Table
            db.run(`CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                api_key TEXT UNIQUE NOT NULL,
                rate_limit INTEGER DEFAULT 100,
                is_admin INTEGER DEFAULT 0
            )`);

            // Access Control Table
            db.run(`CREATE TABLE IF NOT EXISTS access_control (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                api_endpoint TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users (id)
            )`);

            // Usage Logging Table (for daily rate limits)
            db.run(`CREATE TABLE IF NOT EXISTS usage_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                date TEXT NOT NULL,
                hits INTEGER DEFAULT 0,
                FOREIGN KEY (user_id) REFERENCES users (id),
                UNIQUE(user_id, date)
            )`);

            // Initialize default admin user if none exists
            db.get("SELECT COUNT(*) as count FROM users WHERE is_admin = 1", (err, row) => {
                if (err) {
                    console.error("Error checking for admin user", err.message);
                } else if (row.count === 0) {
                    const adminApiKey = uuidv4();
                    db.run(`INSERT INTO users (username, api_key, rate_limit, is_admin) VALUES (?, ?, ?, ?)`,
                        ['admin_shaun', adminApiKey, 999999, 1],
                        function(err) {
                            if (err) console.error("Error creating default admin", err.message);
                            else console.log(`Default admin created. Admin username: admin_shaun, API Key: ${adminApiKey}`);
                        });
                }
            });
        });
    }
});

module.exports = db;
