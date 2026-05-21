require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

// Import routes
const customersRouter = require('./routes/customers');
const packagesRouter = require('./routes/packages');
const invoicesRouter = require('./routes/invoices');
const paymentsRouter = require('./routes/payments');
const mikrotikRouter = require('./routes/mikrotik');
const whatsappRouter = require('./routes/whatsapp');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// API Routes
app.use('/api/customers', customersRouter);
app.use('/api/packages', packagesRouter);
app.use('/api/invoices', invoicesRouter);
app.use('/api/payments', paymentsRouter);
app.use('/api/mikrotik', mikrotikRouter);
app.use('/api/whatsapp', whatsappRouter);

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ 
        success: true, 
        message: 'Billing API is running',
        timestamp: new Date().toISOString()
    });
});

// Root endpoint
app.get('/', (req, res) => {
    res.json({
        name: 'Internet Billing Application',
        version: '1.0.0',
        endpoints: {
            customers: '/api/customers',
            packages: '/api/packages',
            invoices: '/api/invoices',
            payments: '/api/payments',
            mikrotik: '/api/mikrotik',
            whatsapp: '/api/whatsapp',
            health: '/api/health'
        }
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Endpoint not found' });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Error:', err.message);
    res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`API available at http://localhost:${PORT}/api`);
});

module.exports = app;
