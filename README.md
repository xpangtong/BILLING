# Internet Billing Application

Modern internet billing application with Node.js, SQLite3, MikroTik API integration, and WhatsApp notifications.

## Features

- Customer management
- Package/plan management
- Invoice generation
- MikroTik PPPoE integration
- WhatsApp notifications for bills and receipts
- Payment tracking

## Setup

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables in `.env`:
```
PORT=3000
MIKROTIK_HOST=192.168.88.1
MIKROTIK_USER=admin
MIKROTIK_PASSWORD=your_password
WHATSAPP_API_URL=https://api.whatsapp.com/your-endpoint
WHATSAPP_API_KEY=your_api_key
```

3. Run the application:
```bash
node server.js
```

4. Run tests:
```bash
npm test
```

## API Endpoints

- `GET /api/customers` - List all customers
- `POST /api/customers` - Create new customer
- `GET /api/packages` - List all packages
- `POST /api/packages` - Create new package
- `POST /api/invoices` - Generate invoice
- `POST /api/payments` - Record payment
- `POST /api/mikrotik/connect` - Connect to MikroTik
- `POST /api/whatsapp/send` - Send WhatsApp message