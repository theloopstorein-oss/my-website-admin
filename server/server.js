const express = require('express');
const bodyParser = require('body-parser');
const session = require('express-session');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const paymentRoutes = require('./routes/payment');
const categoryRoutes = require('./routes/categories');
const slideshowRoutes = require('./routes/slideshow');
const chatRoutes = require('./routes/chat');
const couponRoutes = require('./routes/coupons');
const settingsRoutes = require('./routes/settings');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(session({
    secret: 'supersecretkey', 
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false }
}));

// API Routes
app.use('/api', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api', paymentRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/slideshow', slideshowRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/settings', settingsRoutes);

// Static Files
app.use(express.static(path.join(__dirname, '../public')));
// Serve uploads
app.use('/uploads', express.static(path.join(__dirname, '../public/uploads')));

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
