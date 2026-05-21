const assert = require('assert');
const MockDatabase = require('./mock-database');

// Simple test runner
console.log('Running database tests...\n');

const db = new MockDatabase();
let passed = 0;
let failed = 0;
let asyncTests = 0;

const runTest = (name, fn) => {
    asyncTests++;
    try {
        fn(() => {
            passed++;
            console.log(`✓ ${name}`);
            asyncTests--;
            if (asyncTests === 0 && pendingTests.length > 0) {
                const next = pendingTests.shift();
                next();
            }
        });
    } catch (error) {
        failed++;
        console.log(`✗ ${name}: ${error.message}`);
        asyncTests--;
        if (asyncTests === 0 && pendingTests.length > 0) {
            const next = pendingTests.shift();
            next();
        }
    }
};

const pendingTests = [];

// Customer tests
runTest('Create customer', (done) => {
    db.createCustomer({ name: 'Test', phone: '08123456789' }, (err, id) => {
        if (err || !id) throw new Error('Failed to create customer');
        done();
    });
});

runTest('Get customers', (done) => {
    db.getCustomers((err, customers) => {
        if (err || customers.length !== 1) throw new Error('Failed to get customers');
        done();
    });
});

runTest('Get customer by ID', (done) => {
    db.getCustomerById(1, (err, customer) => {
        if (err || !customer || customer.name !== 'Test') throw new Error('Failed to get customer');
        done();
    });
});

runTest('Update customer', (done) => {
    db.updateCustomer(1, { name: 'Updated' }, (err, changes) => {
        if (err || changes !== 1) throw new Error('Failed to update customer');
        db.getCustomerById(1, (err, customer) => {
            if (customer.name !== 'Updated') throw new Error('Update did not persist');
            done();
        });
    });
});

runTest('Delete customer', (done) => {
    db.deleteCustomer(1, (err) => {
        if (err) throw new Error('Failed to delete customer');
        db.getCustomers((err, customers) => {
            if (customers.length !== 0) throw new Error('Delete did not work');
            done();
        });
    });
});

// Package tests
runTest('Create package', (done) => {
    db.createPackage({ name: 'Fiber', speed: '50Mbps', price: 300000 }, (err, id) => {
        if (err || !id) throw new Error('Failed to create package');
        done();
    });
});

runTest('Get packages', (done) => {
    db.getPackages((err, packages) => {
        if (err || packages.length !== 1) throw new Error('Failed to get packages');
        done();
    });
});

// Invoice tests
runTest('Create invoice', (done) => {
    db.createInvoice({ customer_id: 1, invoice_number: 'INV-001', amount: 300000, due_date: '2024-02-01', status: 'pending' }, (err, id) => {
        if (err || !id) throw new Error('Failed to create invoice');
        done();
    });
});

runTest('Update invoice status', (done) => {
    db.updateInvoiceStatus(1, 'paid', (err, changes) => {
        if (err || changes !== 1) throw new Error('Failed to update invoice');
        db.getInvoiceById(1, (err, invoice) => {
            if (invoice.status !== 'paid') throw new Error('Status update did not persist');
            done();
        });
    });
});

// Payment tests
runTest('Create payment', (done) => {
    db.createPayment({ invoice_id: 1, amount: 300000, payment_method: 'transfer' }, (err, id) => {
        if (err || !id) throw new Error('Failed to create payment');
        done();
    });
});

runTest('Get payments by invoice', (done) => {
    db.getPaymentsByInvoiceId(1, (err, payments) => {
        if (err || payments.length !== 1) throw new Error('Failed to get payments');
        done();
    });
});

// Log tests
runTest('Log MikroTik action', (done) => {
    db.logMikroTikAction({ customer_id: 1, action: 'create', status: 'success' }, (err) => {
        if (err || db.mikrotikLogs.length !== 1) throw new Error('Failed to log MikroTik action');
        done();
    });
});

runTest('Log WhatsApp message', (done) => {
    db.logWhatsAppMessage({ customer_id: 1, message_type: 'bill', status: 'sent' }, (err) => {
        if (err || db.whatsappLogs.length !== 1) throw new Error('Failed to log WhatsApp message');
        done();
    });
});

// Final summary will be printed when all tests complete
setTimeout(() => {
    console.log(`\n${passed} passed, ${failed} failed`);
    process.exit(failed > 0 ? 1 : 0);
}, 1000);
