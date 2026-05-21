const express = require('express');
const router = express.Router();
const db = require('../database');
const MikroTikService = require('../services/mikrotik');

// Initialize MikroTik service
let mikrotikService = null;

const getMikroTikService = () => {
    if (!mikrotikService) {
        mikrotikService = new MikroTikService(
            process.env.MIKROTIK_HOST || '192.168.88.1',
            process.env.MIKROTIK_USER || 'admin',
            process.env.MIKROTIK_PASSWORD || ''
        );
    }
    return mikrotikService;
};

// Get all customers
router.get('/', (req, res) => {
    db.getCustomers((err, customers) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({ success: true, data: customers });
    });
});

// Get customer by ID
router.get('/:id', (req, res) => {
    db.getCustomerById(req.params.id, (err, customer) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!customer) {
            return res.status(404).json({ error: 'Customer not found' });
        }
        res.json({ success: true, data: customer });
    });
});

// Create new customer
router.post('/', (req, res) => {
    const { name, email, phone, address, pppoe_username, pppoe_password, package_id } = req.body;
    
    if (!name || !phone) {
        return res.status(400).json({ error: 'Name and phone are required' });
    }

    const customerData = { name, email, phone, address, pppoe_username, pppoe_password, package_id };
    
    db.createCustomer(customerData, (err, customerId) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        
        // Create PPPoE secret in MikroTik if credentials provided
        if (pppoe_username && pppoe_password) {
            const mtService = getMikroTikService();
            mtService.createPPPoESecret(pppoe_username, pppoe_password)
                .then(result => {
                    db.logMikroTikAction({
                        customer_id: customerId,
                        action: 'create_pppoe',
                        status: result.success ? 'success' : 'failed',
                        message: result.message
                    });
                });
        }
        
        res.status(201).json({ 
            success: true, 
            message: 'Customer created successfully',
            data: { id: customerId, ...customerData }
        });
    });
});

// Update customer
router.put('/:id', (req, res) => {
    const { name, email, phone, address, pppoe_username, pppoe_password, package_id, status } = req.body;
    
    const customerData = { name, email, phone, address, pppoe_username, pppoe_password, package_id, status };
    
    db.updateCustomer(req.params.id, customerData, (err, changes) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (changes === 0) {
            return res.status(404).json({ error: 'Customer not found' });
        }
        
        // Update PPPoE secret in MikroTik if password changed
        if (pppoe_username && pppoe_password) {
            const mtService = getMikroTikService();
            mtService.updatePPPoESecret(pppoe_username, pppoe_password)
                .then(result => {
                    db.logMikroTikAction({
                        customer_id: req.params.id,
                        action: 'update_pppoe',
                        status: result.success ? 'success' : 'failed',
                        message: result.message
                    });
                });
        }
        
        res.json({ 
            success: true, 
            message: 'Customer updated successfully',
            data: { id: parseInt(req.params.id), ...customerData }
        });
    });
});

// Delete customer
router.delete('/:id', (req, res) => {
    db.getCustomerById(req.params.id, (err, customer) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!customer) {
            return res.status(404).json({ error: 'Customer not found' });
        }
        
        // Delete PPPoE secret from MikroTik
        if (customer.pppoe_username) {
            const mtService = getMikroTikService();
            mtService.deletePPPoESecret(customer.pppoe_username)
                .then(result => {
                    db.logMikroTikAction({
                        customer_id: req.params.id,
                        action: 'delete_pppoe',
                        status: result.success ? 'success' : 'failed',
                        message: result.message
                    });
                });
        }
        
        db.deleteCustomer(req.params.id, (err) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            res.json({ success: true, message: 'Customer deleted successfully' });
        });
    });
});

// Enable/Disable customer (for suspension)
router.patch('/:id/status', (req, res) => {
    const { status } = req.body;
    
    if (!['active', 'suspended', 'inactive'].includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
    }
    
    db.getCustomerById(req.params.id, (err, customer) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!customer) {
            return res.status(404).json({ error: 'Customer not found' });
        }
        
        const mtService = getMikroTikService();
        let mikroTikAction = Promise.resolve();
        
        if (customer.pppoe_username) {
            if (status === 'suspended') {
                mikroTikAction = mtService.disablePPPoESecret(customer.pppoe_username);
            } else if (status === 'active') {
                mikroTikAction = mtService.enablePPPoESecret(customer.pppoe_username);
            }
            
            mikroTikAction.then(result => {
                db.logMikroTikAction({
                    customer_id: req.params.id,
                    action: status === 'suspended' ? 'disable_pppoe' : 'enable_pppoe',
                    status: result.success ? 'success' : 'failed',
                    message: result.message
                });
            });
        }
        
        db.updateCustomer(req.params.id, { status }, (err, changes) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            res.json({ 
                success: true, 
                message: `Customer ${status} successfully`,
                data: { id: parseInt(req.params.id), status }
            });
        });
    });
});

module.exports = router;
