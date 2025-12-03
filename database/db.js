const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcrypt');

const dbPath = path.resolve(__dirname, 'database.sqlite');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        initDb();
    }
});

function initDb() {
    db.serialize(() => {
        // Create Admins Table
        db.run(`CREATE TABLE IF NOT EXISTS admins (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL
        )`);

        // Create Products Table
        // Added description and sizes
        db.run(`CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            price TEXT NOT NULL,
            mrp TEXT, -- MRP Price
            category TEXT NOT NULL,
            images TEXT, -- JSON string of image URLs array
            stock INTEGER DEFAULT 0,
            description TEXT,
            sizes TEXT -- JSON string of sizes array e.g. ["S", "M"]
        )`);

        // Create Orders Table
        db.run(`CREATE TABLE IF NOT EXISTS orders (
            id TEXT PRIMARY KEY, -- Razorpay Order ID
            amount INTEGER NOT NULL,
            currency TEXT DEFAULT 'INR',
            status TEXT DEFAULT 'created',
            customer_email TEXT,
            items TEXT, -- JSON string of cart items
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        // Create Categories Table
        db.run(`CREATE TABLE IF NOT EXISTS categories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT UNIQUE NOT NULL
        )`);

        // Create Slideshow Table
        db.run(`CREATE TABLE IF NOT EXISTS slideshow (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            image_url TEXT NOT NULL,
            link TEXT,
            title TEXT
        )`);

        // Create Coupons Table
        db.run(`CREATE TABLE IF NOT EXISTS coupons (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            code TEXT UNIQUE NOT NULL,
            discount INTEGER NOT NULL, -- Percentage
            expiry_date TEXT,
            status TEXT DEFAULT 'active'
        )`);

        // Create Settings Table
        db.run(`CREATE TABLE IF NOT EXISTS settings (
            key TEXT PRIMARY KEY,
            value TEXT
        )`);

        // Create Chats Table
        db.run(`CREATE TABLE IF NOT EXISTS chats (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id TEXT,
            sender TEXT, -- 'user' or 'bot'
            message TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        // Seed Default Settings if empty
        db.get("SELECT count(*) as count FROM settings", [], (err, row) => {
            if (row && row.count === 0) {
                const defaults = [
                    { key: 'marquee_text', value: 'WORLDWIDE SHIPPING AVAILABLE | NEW WINTER DROP LIVE | USE CODE: LOOP20' },
                    { key: 'site_logo', value: 'LOOPSTORE' },
                    { key: 'social_instagram', value: '#' },
                    { key: 'social_facebook', value: '#' },
                    { key: 'social_twitter', value: '#' },
                    { key: 'social_youtube', value: '#' },
                    { key: 'footer_text', value: '© 2025 Loopstore. All rights reserved.' },
                    { key: 'hero_btn_text', value: 'SHOP NOW' },
                    { key: 'shipping_fee', value: '0' },
                    { key: 'tax_rate', value: '18' }
                ];
                const stmt = db.prepare("INSERT INTO settings (key, value) VALUES (?, ?)");
                defaults.forEach(d => stmt.run(d.key, d.value));
                stmt.finalize();
            }
        });

        // Seed Admin
        const adminEmail = 'admin@loopstore.com';
        const adminPass = 'admin123';
        
        db.get("SELECT * FROM admins WHERE email = ?", [adminEmail], (err, row) => {
            if (!row) {
                const salt = bcrypt.genSaltSync(10);
                const hash = bcrypt.hashSync(adminPass, salt);
                db.run("INSERT INTO admins (email, password) VALUES (?, ?)", [adminEmail, hash], (err) => {
                    if (err) console.error("Error creating admin:", err);
                    else console.log("Default admin created.");
                });
            }
        });
        
        // Seed Default Categories (optional but helpful)
        const defaultCats = ["T-Shirts", "Hoodies", "Outerwear", "Accessories"];
        defaultCats.forEach(cat => {
            db.run("INSERT OR IGNORE INTO categories (name) VALUES (?)", [cat]);
        });

        console.log("Database initialized (No sample products seeded).");
    });
}

module.exports = db;
