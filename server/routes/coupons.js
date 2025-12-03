const express = require('express');
const router = express.Router();
const db = require('../../database/db');

router.get('/', (req, res) => {
    db.all("SELECT * FROM coupons", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Verify Coupon (Public)
router.post('/verify', (req, res) => {
    const { code } = req.body;
    db.get("SELECT * FROM coupons WHERE code = ?", [code], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!row) return res.json({ valid: false, message: 'Invalid Coupon' });
        res.json({ valid: true, discount: row.discount, code: row.code });
    });
});

router.post('/', (req, res) => {
    if (!req.session.adminId) return res.status(401).json({ error: 'Unauthorized' });
    const { code, discount, expiry_date } = req.body;
    db.run("INSERT INTO coupons (code, discount, expiry_date) VALUES (?, ?, ?)", [code, discount, expiry_date], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, code, discount, expiry_date, status: 'active' });
    });
});

router.delete('/:id', (req, res) => {
    if (!req.session.adminId) return res.status(401).json({ error: 'Unauthorized' });
    db.run("DELETE FROM coupons WHERE id = ?", [req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Deleted" });
    });
});

module.exports = router;
