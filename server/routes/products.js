const express = require('express');
const router = express.Router();
const db = require('../../database/db');
const multer = require('multer');
const path = require('path');

// Multer Config
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '../../public/uploads'));
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// Get all products
router.get('/', (req, res) => {
    db.all("SELECT * FROM products", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        const products = rows.map(row => ({
            ...row,
            images: JSON.parse(row.images || '[]'),
            sizes: JSON.parse(row.sizes || '[]')
        }));
        res.json(products);
    });
});

// Get single product
router.get('/:id', (req, res) => {
    db.get("SELECT * FROM products WHERE id = ?", [req.params.id], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!row) return res.status(404).json({ error: 'Product not found' });
        row.images = JSON.parse(row.images || '[]');
        row.sizes = JSON.parse(row.sizes || '[]');
        res.json(row);
    });
});

// Add Product (with File Upload)
router.post('/', upload.array('images_file', 5), (req, res) => {
    if (!req.session.adminId) return res.status(401).json({ error: 'Unauthorized' });

    const { title, price, mrp, category, stock, description, images_url, sizes } = req.body;
    
    // Combine file uploads and URLs
    let imageList = [];
    if (images_url) {
        imageList = images_url.split(',').map(s => s.trim()).filter(s => s);
    }
    
    if (req.files) {
        req.files.forEach(file => {
            imageList.push('/uploads/' + file.filename);
        });
    }

    const imagesStr = JSON.stringify(imageList);
    const sizesStr = JSON.stringify(sizes ? (Array.isArray(sizes) ? sizes : [sizes]) : []);

    const sql = "INSERT INTO products (title, price, mrp, category, stock, images, description, sizes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
    const params = [title, price, mrp, category, stock, imagesStr, description, sizesStr];

    db.run(sql, params, function(err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ message: "Product created", id: this.lastID });
    });
});

// Update Product
router.put('/:id', upload.array('images_file', 5), (req, res) => {
    if (!req.session.adminId) return res.status(401).json({ error: 'Unauthorized' });

    const { title, price, mrp, category, stock, description, images_url, sizes } = req.body;

    let imageList = [];
    if (images_url) {
        imageList = images_url.split(',').map(s => s.trim()).filter(s => s);
    }
    if (req.files) {
        req.files.forEach(file => {
            imageList.push('/uploads/' + file.filename);
        });
    }

    const sizesStr = JSON.stringify(sizes ? (Array.isArray(sizes) ? sizes : [sizes]) : []);
    
    let sql, params;
    
    if (imageList.length > 0) {
        const imagesStr = JSON.stringify(imageList);
        sql = `UPDATE products SET title = ?, price = ?, mrp = ?, category = ?, stock = ?, images = ?, description = ?, sizes = ? WHERE id = ?`;
        params = [title, price, mrp, category, stock, imagesStr, description, sizesStr, req.params.id];
    } else {
        // Keep existing images if none provided? Or update other fields. 
        // For now, if images list is empty but URLs field was cleared, this logic might be ambiguous.
        // Assuming if images_url is empty string and no files, user wants NO images or didn't change them.
        // To be safe, if frontend sends empty string explicitly, we might clear. 
        // But usually frontend "Edit" populates the existing URLs.
        const imagesStr = JSON.stringify([]); 
        // IF we want to support partial update without sending images back, we need to select first.
        // But the previous implementation assumed replacement. Sticking to replacement model for consistency with user request "make it work".
        sql = `UPDATE products SET title = ?, price = ?, mrp = ?, category = ?, stock = ?, images = ?, description = ?, sizes = ? WHERE id = ?`;
        params = [title, price, mrp, category, stock, imagesStr, description, sizesStr, req.params.id];
    }

    db.run(sql, params, function(err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ message: "Product updated" });
    });
});

// Delete Product
router.delete('/:id', (req, res) => {
    if (!req.session.adminId) return res.status(401).json({ error: 'Unauthorized' });
    db.run("DELETE FROM products WHERE id = ?", req.params.id, function(err) {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ message: "Product deleted" });
    });
});

module.exports = router;
