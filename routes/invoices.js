const express = require('express');
const router = express.Router();
const db = require('../database');
const WhatsAppService = require('../services/whatsapp');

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

// Generate invoice number
const generateInvoiceNumber = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `INV-${year}${month}-${random}`;
};

// Get all invoices
router.get('/', (req, res) => {
    db.getInvoices((err, invoices) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({ success: true, data: invoices });
    });
});

// Get invoice by ID
router.get('/:id', (req, res) => {
    db.getInvoiceById(req.params.id, (err, invoice) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!invoice) {
            return res.status(404).json({ error: 'Invoice not found' });
        }
        res.json({ success: true, data: invoice });
    });
});

// Create new invoice
router.post('/', async (req, res) => {
    const { customer_id, amount, due_date, description, send_whatsapp } = req.body;
    
    if (!customer_id || !amount || !due_date) {
        return res.status(400).json({ error: 'Customer ID, amount, and due date are required' });
    }

    // Get customer details
    db.getCustomerById(customer_id, async (err, customer) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!customer) {
            return res.status(404).json({ error: 'Customer not found' });
        }

        const invoiceData = {
            customer_id,
            invoice_number: generateInvoiceNumber(),
            amount,
            due_date,
            status: 'pending',
            description: description || `Invoice for ${customer.name}`
        };

        db.createInvoice(invoiceData, async (err, invoiceId) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            // Get full invoice details with customer info
            db.getInvoiceById(invoiceId, async (err, invoice) => {
                if (err) {
                    return res.status(500).json({ error: err.message });
                }

                // Send WhatsApp notification if requested
                if (send_whatsapp) {
                    const waService = getWhatsAppService();
                    const result = await waService.sendBillNotification(customer, invoice);
                    
                    db.logWhatsAppMessage({
                        customer_id,
                        invoice_id: invoiceId,
                        message_type: 'bill_notification',
                        phone: customer.phone,
                        status: result.success ? 'sent' : 'failed',
                        response: JSON.stringify(result)
                    });
                }

                res.status(201).json({ 
                    success: true, 
                    message: 'Invoice created successfully',
                    data: invoice
                });
            });
        });
    });
});

// Update invoice status
router.patch('/:id/status', (req, res) => {
    const { status } = req.body;
    
    if (!['pending', 'paid', 'cancelled', 'overdue'].includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
    }

    db.updateInvoiceStatus(req.params.id, status, (err, changes) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (changes === 0) {
            return res.status(404).json({ error: 'Invoice not found or already paid' });
        }
        res.json({ 
            success: true, 
            message: 'Invoice status updated successfully',
            data: { id: parseInt(req.params.id), status }
        });
    });
});

module.exports = router;
