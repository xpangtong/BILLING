const express = require('express');
const router = express.Router();
const db = require('../database');

// Get all packages
router.get('/', (req, res) => {
    db.getPackages((err, packages) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({ success: true, data: packages });
    });
});

// Get package by ID
router.get('/:id', (req, res) => {
    db.getPackageById(req.params.id, (err, package_) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!package_) {
            return res.status(404).json({ error: 'Package not found' });
        }
        res.json({ success: true, data: package_ });
    });
});

// Create new package
router.post('/', (req, res) => {
    const { name, speed, price, bandwidth_limit, description } = req.body;
    
    if (!name || !speed || !price) {
        return res.status(400).json({ error: 'Name, speed, and price are required' });
    }

    const packageData = { name, speed, price, bandwidth_limit, description };
    
    db.createPackage(packageData, (err, packageId) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.status(201).json({ 
            success: true, 
            message: 'Package created successfully',
            data: { id: packageId, ...packageData }
        });
    });
});

module.exports = router;
