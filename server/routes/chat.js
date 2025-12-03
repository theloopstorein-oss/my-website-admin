const express = require('express');
const router = express.Router();
const db = require('../../database/db');

// Get chats (Admin)
router.get('/', (req, res) => {
    if (!req.session.adminId) return res.status(401).json({ error: 'Unauthorized' });
    db.all("SELECT * FROM chats ORDER BY timestamp DESC LIMIT 100", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Chat Interaction
router.post('/', (req, res) => {
    const { message, session_id } = req.body;
    const sessionId = session_id || 'guest-' + Date.now();
    
    if (!message) return res.json({ reply: "I didn't catch that." });
    
    // Save User Message
    db.run("INSERT INTO chats (session_id, sender, message) VALUES (?, 'user', ?)", [sessionId, message]);

    const lowerMsg = message.toLowerCase();
    let reply = "";

    // Specific Logic
    if (lowerMsg.includes('return') || lowerMsg.includes('refund')) {
        reply = "We offer a 30-day hassle-free return policy. Visit our Returns page for more details.";
    } else if (lowerMsg.includes('shipping') || lowerMsg.includes('delivery')) {
        reply = "We ship worldwide! Standard delivery takes 3-5 business days.";
    } else if (lowerMsg.includes('track')) {
        reply = "You can track your order using the 'Track Order' link in the menu.";
    } else if (lowerMsg.includes('size') || lowerMsg.includes('fit')) {
        reply = "Our fits are true-to-size. For oversized looks, go one size up!";
    } else if (lowerMsg.includes('discount') || lowerMsg.includes('coupon')) {
        reply = "Use code LOOP20 for 20% off your first order.";
    } else if (lowerMsg.includes('contact') || lowerMsg.includes('support') || lowerMsg.includes('help')) {
        reply = "I'll assign a support executive to assist you shortly. You can also email support@loopstore.com.";
    } else if (lowerMsg === "hello" || lowerMsg === "hi") {
        reply = "Hi there! Welcome to Loop Support. How can I help you today?";
    } else {
        // Product Search Logic
        db.all("SELECT title, price FROM products", [], (err, rows) => {
            if (!err && rows) {
                const found = rows.filter(p => lowerMsg.includes(p.title.toLowerCase()));
                if (found.length > 0) {
                    const p = found[0];
                    reply = `I found the ${p.title} for ${p.price}. Would you like to buy it?`;
                } else if (lowerMsg.includes('shirt') || lowerMsg.includes('hoodie')) {
                    reply = "Check out our latest collections in the Shop section!";
                } else {
                    // Fallback
                    reply = "I'm not sure about that. I'll assign a support executive to look into your query. In the meantime, feel free to browse our collection.";
                }
            } else {
                reply = "I'm having trouble accessing product info right now.";
            }
            
            // Save Bot Reply & Send Response
            finalizeChat(res, sessionId, reply);
        });
        return;
    }

    finalizeChat(res, sessionId, reply);
});

function finalizeChat(res, sessionId, reply) {
    db.run("INSERT INTO chats (session_id, sender, message) VALUES (?, 'bot', ?)", [sessionId, reply]);
    res.json({ reply, session_id: sessionId });
}

module.exports = router;
