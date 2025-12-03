const express = require('express');
const router = express.Router();
const db = require('../../database/db');
const bcrypt = require('bcrypt');

// Admin Login
router.post('/login', (req, res) => {
    const { email, password } = req.body;
    
    db.get("SELECT * FROM admins WHERE email = ?", [email], (err, admin) => {
        if (err) return res.status(500).json({ error: "Database error" });
        if (!admin) return res.status(401).json({ error: "Invalid credentials" });

        const isValid = bcrypt.compareSync(password, admin.password);
        if (isValid) {
            req.session.adminId = admin.id;
            req.session.email = admin.email;
            return res.json({ success: true, message: "Login successful" });
        } else {
            return res.status(401).json({ error: "Invalid credentials" });
        }
    });
});

// Check Session Status
router.get('/me', (req, res) => {
    if (req.session.adminId) {
        res.json({ authenticated: true, email: req.session.email });
    } else {
        res.json({ authenticated: false });
    }
});

// Logout
router.post('/logout', (req, res) => {
    req.session.destroy();
    res.json({ success: true, message: "Logged out" });
});

module.exports = router;
