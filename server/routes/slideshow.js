const express = require('express');
const router = express.Router();
const db = require('../../database/db');

// Get slideshow images
router.get('/', (req, res) => {
    db.all("SELECT * FROM slideshow", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Add slide
router.post('/', (req, res) => {
    if (!req.session.adminId) return res.status(401).json({ error: 'Unauthorized' });
    const { image_url, link, title } = req.body;
    db.run("INSERT INTO slideshow (image_url, link, title) VALUES (?, ?, ?)", [image_url, link, title], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, image_url, link, title });
    });
});

// Delete slide
router.delete('/:id', (req, res) => {
    if (!req.session.adminId) return res.status(401).json({ error: 'Unauthorized' });
    db.run("DELETE FROM slideshow WHERE id = ?", [req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Deleted" });
    });
});

module.exports = router;
