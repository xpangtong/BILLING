const assert = require('assert');

// Simple test runner
console.log('Running WhatsApp service tests...\n');

const WhatsAppService = require('../services/whatsapp');
const waService = new WhatsAppService('https://api.whatsapp.com/test', 'test-api-key');
let passed = 0;
let failed = 0;

const runTest = async (name, fn) => {
    try {
        await fn();
        passed++;
        console.log(`✓ ${name}`);
    } catch (error) {
        failed++;
        console.log(`✗ ${name}: ${error.message}`);
    }
};

(async () => {
    await runTest('Send message', async () => {
        const result = await waService.sendMessage('08123456789', 'Test');
        if (!result.success) throw new Error('Send failed');
    });

    await runTest('Send bill notification', async () => {
        const customer = { name: 'Test', phone: '08123456789' };
        const invoice = { invoice_number: 'INV-001', amount: 300000, due_date: '2024-02-01', package_name: 'Fiber' };
        const result = await waService.sendBillNotification(customer, invoice);
        if (!result.success) throw new Error('Bill notification failed');
    });

    await runTest('Send payment receipt', async () => {
        const customer = { name: 'Test', phone: '08123456789' };
        const invoice = { invoice_number: 'INV-001' };
        const payment = { amount: 300000, payment_date: new Date(), payment_method: 'transfer' };
        const result = await waService.sendPaymentReceipt(customer, invoice, payment);
        if (!result.success) throw new Error('Receipt failed');
    });

    await runTest('Send reminder', async () => {
        const customer = { name: 'Test', phone: '08123456789' };
        const invoice = { invoice_number: 'INV-001', amount: 300000, due_date: '2024-02-01' };
        const result = await waService.sendReminder(customer, invoice);
        if (!result.success) throw new Error('Reminder failed');
    });

    await runTest('Send suspension notice', async () => {
        const customer = { name: 'Test', phone: '08123456789' };
        const invoice = { invoice_number: 'INV-001', amount: 300000, due_date: '2024-02-01' };
        const result = await waService.sendSuspensionNotice(customer, invoice);
        if (!result.success) throw new Error('Suspension notice failed');
    });

    console.log(`\n${passed} passed, ${failed} failed`);
    process.exit(failed > 0 ? 1 : 0);
})();
