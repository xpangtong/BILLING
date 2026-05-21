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

// Get all payments
router.get('/', (req, res) => {
    // Get all invoices first to get payments
    db.getInvoices((err, invoices) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        
        // Get payments for each invoice
        const paymentPromises = invoices.map(invoice => 
            new Promise((resolve) => {
                db.getPaymentsByInvoiceId(invoice.id, (err, payments) => {
                    if (payments && payments.length > 0) {
                        resolve(payments.map(p => ({ ...p, invoice_number: invoice.invoice_number })));
                    } else {
                        resolve([]);
                    }
                });
            })
        );
        
        Promise.all(paymentPromises).then(results => {
            const allPayments = results.flat();
            res.json({ success: true, data: allPayments });
        });
    });
});

// Record new payment
router.post('/', async (req, res) => {
    const { invoice_id, amount, payment_method, reference, notes, send_whatsapp } = req.body;
    
    if (!invoice_id || !amount) {
        return res.status(400).json({ error: 'Invoice ID and amount are required' });
    }

    // Get invoice details
    db.getInvoiceById(invoice_id, async (err, invoice) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!invoice) {
            return res.status(404).json({ error: 'Invoice not found' });
        }

        const paymentData = {
            invoice_id,
            amount,
            payment_method: payment_method || 'transfer',
            reference,
            notes
        };

        db.createPayment(paymentData, async (err, paymentId) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            // Update invoice status to paid
            db.updateInvoiceStatus(invoice_id, 'paid', async (err) => {
                if (err) {
                    return res.status(500).json({ error: err.message });
                }

                // Get customer details
                db.getCustomerById(invoice.customer_id, async (err, customer) => {
                    if (err) {
                        return res.status(500).json({ error: err.message });
                    }

                    // Get payment details
                    db.getPaymentsByInvoiceId(invoice_id, async (err, payments) => {
                        if (err) {
                            return res.status(500).json({ error: err.message });
                        }
                        
                        const payment = payments.find(p => p.id === paymentId);

                        // Send WhatsApp receipt if requested
                        if (send_whatsapp && customer && payment) {
                            const waService = getWhatsAppService();
                            const result = await waService.sendPaymentReceipt(customer, invoice, payment);
                            
                            db.logWhatsAppMessage({
                                customer_id: invoice.customer_id,
                                invoice_id,
                                message_type: 'payment_receipt',
                                phone: customer.phone,
                                status: result.success ? 'sent' : 'failed',
                                response: JSON.stringify(result)
                            });
                        }

                        res.status(201).json({ 
                            success: true, 
                            message: 'Payment recorded successfully',
                            data: { id: paymentId, ...paymentData }
                        });
                    });
                });
            });
        });
    });
});

// Get payments by invoice ID
router.get('/invoice/:invoice_id', (req, res) => {
    db.getPaymentsByInvoiceId(req.params.invoice_id, (err, payments) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({ success: true, data: payments });
    });
});

module.exports = router;
