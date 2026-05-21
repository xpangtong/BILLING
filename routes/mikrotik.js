const express = require('express');
const router = express.Router();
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

// Connect to MikroTik
router.post('/connect', async (req, res) => {
    const { host, username, password } = req.body;
    
    const mtService = getMikroTikService();
    
    // Override with provided credentials if any
    if (host) mtService.host = host;
    if (username) mtService.username = username;
    if (password) mtService.password = password;
    
    try {
        const result = await mtService.connect();
        if (result.success) {
            res.json({ success: true, message: 'Connected to MikroTik', data: { host: mtService.host } });
        } else {
            res.status(500).json({ success: false, message: result.message });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get active connections
router.get('/connections', async (req, res) => {
    const mtService = getMikroTikService();
    
    try {
        const result = await mtService.getActiveConnections();
        if (result.success) {
            res.json({ success: true, data: result.data });
        } else {
            res.status(500).json({ success: false, message: result.message });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create PPPoE secret
router.post('/pppoe/create', async (req, res) => {
    const { username, password, service, profile } = req.body;
    
    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required' });
    }
    
    const mtService = getMikroTikService();
    
    try {
        const result = await mtService.createPPPoESecret(username, password, service, profile);
        if (result.success) {
            res.json({ success: true, message: result.message, data: result.data });
        } else {
            res.status(500).json({ success: false, message: result.message });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update PPPoE secret
router.put('/pppoe/:username', async (req, res) => {
    const { username } = req.params;
    const { password } = req.body;
    
    if (!password) {
        return res.status(400).json({ error: 'Password is required' });
    }
    
    const mtService = getMikroTikService();
    
    try {
        const result = await mtService.updatePPPoESecret(username, password);
        if (result.success) {
            res.json({ success: true, message: result.message });
        } else {
            res.status(500).json({ success: false, message: result.message });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete PPPoE secret
router.delete('/pppoe/:username', async (req, res) => {
    const { username } = req.params;
    
    const mtService = getMikroTikService();
    
    try {
        const result = await mtService.deletePPPoESecret(username);
        if (result.success) {
            res.json({ success: true, message: result.message });
        } else {
            res.status(500).json({ success: false, message: result.message });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Enable PPPoE secret
router.post('/pppoe/:username/enable', async (req, res) => {
    const { username } = req.params;
    
    const mtService = getMikroTikService();
    
    try {
        const result = await mtService.enablePPPoESecret(username);
        if (result.success) {
            res.json({ success: true, message: result.message });
        } else {
            res.status(500).json({ success: false, message: result.message });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Disable PPPoE secret
router.post('/pppoe/:username/disable', async (req, res) => {
    const { username } = req.params;
    
    const mtService = getMikroTikService();
    
    try {
        const result = await mtService.disablePPPoESecret(username);
        if (result.success) {
            res.json({ success: true, message: result.message });
        } else {
            res.status(500).json({ success: false, message: result.message });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Disconnect user
router.post('/disconnect/:username', async (req, res) => {
    const { username } = req.params;
    
    const mtService = getMikroTikService();
    
    try {
        const result = await mtService.disconnectUser(username);
        if (result.success) {
            res.json({ success: true, message: result.message });
        } else {
            res.status(500).json({ success: false, message: result.message });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
