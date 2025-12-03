const express = require('express');
const router = express.Router();
const db = require('../../database/db');

// Get all categories
router.get('/', (req, res) => {
    db.all("SELECT * FROM categories", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Add category
router.post('/', (req, res) => {
    if (!req.session.adminId) return res.status(401).json({ error: 'Unauthorized' });
    const { name } = req.body;
    db.run("INSERT INTO categories (name) VALUES (?)", [name], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, name });
    });
});

// Delete category
router.delete('/:id', (req, res) => {
    if (!req.session.adminId) return res.status(401).json({ error: 'Unauthorized' });
    db.run("DELETE FROM categories WHERE id = ?", [req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Deleted" });
    });
});

module.exports = router;
