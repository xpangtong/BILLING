const assert = require('assert');

// Mock database for testing
class MockDatabase {
    constructor() {
        this.customers = [];
        this.packages = [];
        this.invoices = [];
        this.payments = [];
        this.mikrotikLogs = [];
        this.whatsappLogs = [];
    }

    createCustomer(data, callback) {
        const customer = { id: this.customers.length + 1, ...data, created_at: new Date() };
        this.customers.push(customer);
        callback(null, customer.id);
    }

    getCustomers(callback) {
        callback(null, this.customers);
    }

    getCustomerById(id, callback) {
        const customer = this.customers.find(c => c.id === parseInt(id));
        callback(null, customer || null);
    }

    updateCustomer(id, data, callback) {
        const index = this.customers.findIndex(c => c.id === parseInt(id));
        if (index !== -1) {
            this.customers[index] = { ...this.customers[index], ...data };
            callback(null, 1);
        } else {
            callback(null, 0);
        }
    }

    deleteCustomer(id, callback) {
        const index = this.customers.findIndex(c => c.id === parseInt(id));
        if (index !== -1) {
            this.customers.splice(index, 1);
            callback(null);
        } else {
            callback(new Error('Customer not found'));
        }
    }

    createPackage(data, callback) {
        const pkg = { id: this.packages.length + 1, ...data, created_at: new Date() };
        this.packages.push(pkg);
        callback(null, pkg.id);
    }

    getPackages(callback) {
        callback(null, this.packages);
    }

    getPackageById(id, callback) {
        const pkg = this.packages.find(p => p.id === parseInt(id));
        callback(null, pkg || null);
    }

    createInvoice(data, callback) {
        const invoice = { id: this.invoices.length + 1, ...data, created_at: new Date() };
        this.invoices.push(invoice);
        callback(null, invoice.id);
    }

    getInvoices(callback) {
        callback(null, this.invoices);
    }

    getInvoiceById(id, callback) {
        const invoice = this.invoices.find(i => i.id === parseInt(id));
        callback(null, invoice || null);
    }

    updateInvoiceStatus(id, status, callback) {
        const index = this.invoices.findIndex(i => i.id === parseInt(id));
        if (index !== -1) {
            this.invoices[index].status = status;
            callback(null, 1);
        } else {
            callback(null, 0);
        }
    }

    createPayment(data, callback) {
        const payment = { id: this.payments.length + 1, ...data, payment_date: new Date() };
        this.payments.push(payment);
        callback(null, payment.id);
    }

    getPaymentsByInvoiceId(invoiceId, callback) {
        const payments = this.payments.filter(p => p.invoice_id === parseInt(invoiceId));
        callback(null, payments);
    }

    logMikroTikAction(data, callback) {
        this.mikrotikLogs.push({ ...data, created_at: new Date() });
        callback(null);
    }

    logWhatsAppMessage(data, callback) {
        this.whatsappLogs.push({ ...data, created_at: new Date() });
        callback(null);
    }

    close() {}
}

module.exports = MockDatabase;
