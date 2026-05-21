const express = require('express');
const router = express.Router();
const WhatsAppService = require('../services/whatsapp');
const db = require('../database');

// Initialize WhatsApp service
let whatsappService = null;

const getWhatsAppService = () => {
    if (!whatsappService) {
        whatsappService = new WhatsAppService(
            process.env.WHATSAPP_API_URL || '',
            process.env.WHATSAPP_API_KEY || ''
        );
    }
    return whatsappService;
};

// Send test message
router.post('/test', (req, res) => {
    const { phone, message } = req.body;
    
    if (!phone || !message) {
        return res.status(400).json({ error: 'Phone and message are required' });
    }

    const waService = getWhatsAppService();
    waService.sendMessage(phone, message)
        .then(result => {
            if (result.success) {
                res.json({ success: true, message: 'Test message sent', data: result.data });
            } else {
                res.status(500).json({ success: false, message: result.message });
            }
        })
        .catch(error => {
            res.status(500).json({ error: error.message });
        });
});

// Send bill notification manually
router.post('/bill-notification', async (req, res) => {
    const { customer_id, invoice_id } = req.body;
    
    if (!customer_id || !invoice_id) {
        return res.status(400).json({ error: 'Customer ID and Invoice ID are required' });
    }

    try {
        // Get customer and invoice details
        const customer = await new Promise((resolve, reject) => {
            db.getCustomerById(customer_id, (err, customer) => {
                if (err) reject(err);
                else resolve(customer);
            });
        });

        const invoice = await new Promise((resolve, reject) => {
            db.getInvoiceById(invoice_id, (err, invoice) => {
                if (err) reject(err);
                else resolve(invoice);
            });
        });

        if (!customer || !invoice) {
            return res.status(404).json({ error: 'Customer or invoice not found' });
        }

        const waService = getWhatsAppService();
        const result = await waService.sendBillNotification(customer, invoice);
        
        db.logWhatsAppMessage({
            customer_id,
            invoice_id,
            message_type: 'bill_notification',
            phone: customer.phone,
            status: result.success ? 'sent' : 'failed',
            response: JSON.stringify(result)
        });

        if (result.success) {
            res.json({ success: true, message: 'Bill notification sent', data: result.data });
        } else {
            res.status(500).json({ success: false, message: result.message });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Send payment receipt manually
router.post('/payment-receipt', async (req, res) => {
    const { customer_id, invoice_id, payment_id } = req.body;
    
    if (!customer_id || !invoice_id || !payment_id) {
        return res.status(400).json({ error: 'Customer ID, Invoice ID, and Payment ID are required' });
    }

    try {
        const customer = await new Promise((resolve, reject) => {
            db.getCustomerById(customer_id, (err, customer) => {
                if (err) reject(err);
                else resolve(customer);
            });
        });

        const invoice = await new Promise((resolve, reject) => {
            db.getInvoiceById(invoice_id, (err, invoice) => {
                if (err) reject(err);
                else resolve(invoice);
            });
        });

        const payments = await new Promise((resolve, reject) => {
            db.getPaymentsByInvoiceId(invoice_id, (err, payments) => {
                if (err) reject(err);
                else resolve(payments);
            });
        });

        const payment = payments.find(p => p.id === payment_id);

        if (!customer || !invoice || !payment) {
            return res.status(404).json({ error: 'Customer, invoice, or payment not found' });
        }

        const waService = getWhatsAppService();
        const result = await waService.sendPaymentReceipt(customer, invoice, payment);
        
        db.logWhatsAppMessage({
            customer_id,
            invoice_id,
            message_type: 'payment_receipt',
            phone: customer.phone,
            status: result.success ? 'sent' : 'failed',
            response: JSON.stringify(result)
        });

        if (result.success) {
            res.json({ success: true, message: 'Payment receipt sent', data: result.data });
        } else {
            res.status(500).json({ success: false, message: result.message });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Send reminder manually
router.post('/reminder', async (req, res) => {
    const { customer_id, invoice_id } = req.body;
    
    if (!customer_id || !invoice_id) {
        return res.status(400).json({ error: 'Customer ID and Invoice ID are required' });
    }

    try {
        const customer = await new Promise((resolve, reject) => {
            db.getCustomerById(customer_id, (err, customer) => {
                if (err) reject(err);
                else resolve(customer);
            });
        });

        const invoice = await new Promise((resolve, reject) => {
            db.getInvoiceById(invoice_id, (err, invoice) => {
                if (err) reject(err);
                else resolve(invoice);
            });
        });

        if (!customer || !invoice) {
            return res.status(404).json({ error: 'Customer or invoice not found' });
        }

        const waService = getWhatsAppService();
        const result = await waService.sendReminder(customer, invoice);
        
        db.logWhatsAppMessage({
            customer_id,
            invoice_id,
            message_type: 'reminder',
            phone: customer.phone,
            status: result.success ? 'sent' : 'failed',
            response: JSON.stringify(result)
        });

        if (result.success) {
            res.json({ success: true, message: 'Reminder sent', data: result.data });
        } else {
            res.status(500).json({ success: false, message: result.message });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
