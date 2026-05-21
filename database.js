const sqlite3 = require('sqlite3').verbose();
const path = require('path');

class Database {
    constructor() {
        this.db = new sqlite3.Database(path.join(__dirname, 'billing.db'));
        this.initializeTables();
    }

    initializeTables() {
        this.db.serialize(() => {
            // Customers table
            this.db.run(`
                CREATE TABLE IF NOT EXISTS customers (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT NOT NULL,
                    email TEXT UNIQUE,
                    phone TEXT NOT NULL,
                    address TEXT,
                    pppoe_username TEXT UNIQUE,
                    pppoe_password TEXT,
                    package_id INTEGER,
                    status TEXT DEFAULT 'active',
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (package_id) REFERENCES packages(id)
                )
            `);

            // Packages table
            this.db.run(`
                CREATE TABLE IF NOT EXISTS packages (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT NOT NULL,
                    speed TEXT NOT NULL,
                    price REAL NOT NULL,
                    bandwidth_limit TEXT,
                    description TEXT,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
                )
            `);

            // Invoices table
            this.db.run(`
                CREATE TABLE IF NOT EXISTS invoices (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    customer_id INTEGER NOT NULL,
                    invoice_number TEXT UNIQUE NOT NULL,
                    amount REAL NOT NULL,
                    due_date DATE NOT NULL,
                    status TEXT DEFAULT 'pending',
                    description TEXT,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    paid_at DATETIME,
                    FOREIGN KEY (customer_id) REFERENCES customers(id)
                )
            `);

            // Payments table
            this.db.run(`
                CREATE TABLE IF NOT EXISTS payments (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    invoice_id INTEGER NOT NULL,
                    amount REAL NOT NULL,
                    payment_method TEXT,
                    payment_date DATETIME DEFAULT CURRENT_TIMESTAMP,
                    reference TEXT,
                    notes TEXT,
                    FOREIGN KEY (invoice_id) REFERENCES invoices(id)
                )
            `);

            // MikroTik logs table
            this.db.run(`
                CREATE TABLE IF NOT EXISTS mikrotik_logs (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    customer_id INTEGER,
                    action TEXT NOT NULL,
                    status TEXT,
                    message TEXT,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (customer_id) REFERENCES customers(id)
                )
            `);

            // WhatsApp logs table
            this.db.run(`
                CREATE TABLE IF NOT EXISTS whatsapp_logs (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    customer_id INTEGER,
                    invoice_id INTEGER,
                    message_type TEXT,
                    phone TEXT,
                    status TEXT,
                    response TEXT,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (customer_id) REFERENCES customers(id),
                    FOREIGN KEY (invoice_id) REFERENCES invoices(id)
                )
            `);
        });
    }

    // Customer operations
    createCustomer(customerData, callback) {
        const { name, email, phone, address, pppoe_username, pppoe_password, package_id } = customerData;
        const sql = `INSERT INTO customers (name, email, phone, address, pppoe_username, pppoe_password, package_id) 
                     VALUES (?, ?, ?, ?, ?, ?, ?)`;
        this.db.run(sql, [name, email, phone, address, pppoe_username, pppoe_password, package_id], function(err) {
            if (callback) callback(err, this ? this.lastID : null);
        });
    }

    getCustomers(callback) {
        const sql = `SELECT c.*, p.name as package_name, p.speed, p.price 
                     FROM customers c 
                     LEFT JOIN packages p ON c.package_id = p.id 
                     ORDER BY c.created_at DESC`;
        this.db.all(sql, callback);
    }

    getCustomerById(id, callback) {
        const sql = `SELECT c.*, p.name as package_name, p.speed, p.price 
                     FROM customers c 
                     LEFT JOIN packages p ON c.package_id = p.id 
                     WHERE c.id = ?`;
        this.db.get(sql, [id], callback);
    }

    updateCustomer(id, customerData, callback) {
        const { name, email, phone, address, pppoe_username, pppoe_password, package_id, status } = customerData;
        const sql = `UPDATE customers 
                     SET name=?, email=?, phone=?, address=?, pppoe_username=?, pppoe_password=?, 
                         package_id=?, status=?, updated_at=CURRENT_TIMESTAMP 
                     WHERE id=?`;
        this.db.run(sql, [name, email, phone, address, pppoe_username, pppoe_password, package_id, status, id], function(err) {
            if (callback) callback(err, this ? this.changes : 0);
        });
    }

    deleteCustomer(id, callback) {
        const sql = `DELETE FROM customers WHERE id=?`;
        this.db.run(sql, [id], callback);
    }

    // Package operations
    createPackage(packageData, callback) {
        const { name, speed, price, bandwidth_limit, description } = packageData;
        const sql = `INSERT INTO packages (name, speed, price, bandwidth_limit, description) 
                     VALUES (?, ?, ?, ?, ?)`;
        this.db.run(sql, [name, speed, price, bandwidth_limit, description], function(err) {
            if (callback) callback(err, this ? this.lastID : null);
        });
    }

    getPackages(callback) {
        const sql = `SELECT * FROM packages ORDER BY price ASC`;
        this.db.all(sql, callback);
    }

    getPackageById(id, callback) {
        const sql = `SELECT * FROM packages WHERE id=?`;
        this.db.get(sql, [id], callback);
    }

    // Invoice operations
    createInvoice(invoiceData, callback) {
        const { customer_id, invoice_number, amount, due_date, status, description } = invoiceData;
        const sql = `INSERT INTO invoices (customer_id, invoice_number, amount, due_date, status, description) 
                     VALUES (?, ?, ?, ?, ?, ?)`;
        this.db.run(sql, [customer_id, invoice_number, amount, due_date, status || 'pending', description], function(err) {
            if (callback) callback(err, this ? this.lastID : null);
        });
    }

    getInvoices(callback) {
        const sql = `SELECT i.*, c.name as customer_name, c.phone, c.email 
                     FROM invoices i 
                     JOIN customers c ON i.customer_id = c.id 
                     ORDER BY i.created_at DESC`;
        this.db.all(sql, callback);
    }

    getInvoiceById(id, callback) {
        const sql = `SELECT i.*, c.name as customer_name, c.phone, c.email, c.address, 
                            p.name as package_name, p.speed
                     FROM invoices i 
                     JOIN customers c ON i.customer_id = c.id 
                     LEFT JOIN packages p ON c.package_id = p.id 
                     WHERE i.id=?`;
        this.db.get(sql, [id], callback);
    }

    getInvoiceByNumber(invoice_number, callback) {
        const sql = `SELECT i.*, c.name as customer_name, c.phone, c.email 
                     FROM invoices i 
                     JOIN customers c ON i.customer_id = c.id 
                     WHERE i.invoice_number=?`;
        this.db.get(sql, [invoice_number], callback);
    }

    updateInvoiceStatus(id, status, callback) {
        const sql = `UPDATE invoices SET status=?, paid_at=CURRENT_TIMESTAMP WHERE id=? AND status='pending'`;
        this.db.run(sql, [status, id], function(err) {
            if (callback) callback(err, this ? this.changes : 0);
        });
    }

    // Payment operations
    createPayment(paymentData, callback) {
        const { invoice_id, amount, payment_method, reference, notes } = paymentData;
        const sql = `INSERT INTO payments (invoice_id, amount, payment_method, reference, notes) 
                     VALUES (?, ?, ?, ?, ?)`;
        this.db.run(sql, [invoice_id, amount, payment_method, reference, notes], function(err) {
            if (callback) callback(err, this ? this.lastID : null);
        });
    }

    getPaymentsByInvoiceId(invoice_id, callback) {
        const sql = `SELECT * FROM payments WHERE invoice_id=? ORDER BY payment_date DESC`;
        this.db.all(sql, [invoice_id], callback);
    }

    // Log operations
    logMikroTikAction(data, callback) {
        const { customer_id, action, status, message } = data;
        const sql = `INSERT INTO mikrotik_logs (customer_id, action, status, message) 
                     VALUES (?, ?, ?, ?)`;
        this.db.run(sql, [customer_id, action, status, message], callback);
    }

    logWhatsAppMessage(data, callback) {
        const { customer_id, invoice_id, message_type, phone, status, response } = data;
        const sql = `INSERT INTO whatsapp_logs (customer_id, invoice_id, message_type, phone, status, response) 
                     VALUES (?, ?, ?, ?, ?, ?)`;
        this.db.run(sql, [customer_id, invoice_id, message_type, phone, status, response], callback);
    }

    close() {
        this.db.close();
    }
}

module.exports = new Database();
