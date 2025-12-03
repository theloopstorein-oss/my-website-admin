const express = require('express');
const router = express.Router();
const db = require('../../database/db');
const multer = require('multer');
const path = require('path');

// Multer Config
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '../../public/uploads/logos'));
    },
    filename: (req, file, cb) => {
        cb(null, 'logo-' + Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// Get All Settings
router.get('/', (req, res) => {
    db.all("SELECT * FROM settings", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        const settings = {};
        rows.forEach(r => settings[r.key] = r.value);
        res.json(settings);
    });
});

// Update Settings (Batch + Logo Upload)
router.post('/', upload.single('site_logo_file'), (req, res) => {
    if (!req.session.adminId) return res.status(401).json({ error: 'Unauthorized' });
    
    // req.body contains key-value pairs
    // If file uploaded, update site_logo value
    const settings = { ...req.body };
    if (req.file) {
        settings['site_logo'] = '/uploads/logos/' + req.file.filename;
    }

    const stmt = db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)");
    
    db.serialize(() => {
        db.run("BEGIN TRANSACTION");
        try {
            for (const [key, value] of Object.entries(settings)) {
                stmt.run(key, value);
            }
            db.run("COMMIT");
            res.json({ message: "Settings updated", logo: settings['site_logo'] });
        } catch (error) {
            db.run("ROLLBACK");
            res.status(500).json({ error: error.message });
        }
        stmt.finalize();
    });
});

module.exports = router;
