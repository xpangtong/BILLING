const axios = require('axios');

class WhatsAppService {
    constructor(apiUrl, apiKey) {
        this.apiUrl = apiUrl;
        this.apiKey = apiKey;
    }

    async sendMessage(phone, message) {
        try {
            // Simulating WhatsApp API call
            console.log(`Sending WhatsApp message to ${phone}: ${message.substring(0, 50)}...`);
            
            // In production, replace with actual WhatsApp API call
            // Example for Twilio WhatsApp API or other providers
            /*
            const response = await axios.post(this.apiUrl, {
                to: phone,
                message: message
            }, {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                }
            });
            */

            return {
                success: true,
                message: 'Message sent successfully',
                data: { phone, message }
            };
        } catch (error) {
            console.error('WhatsApp send error:', error.message);
            return {
                success: false,
                message: error.message
            };
        }
    }

    async sendBillNotification(customer, invoice) {
        const message = `
*TAGIHAN INTERNET*

Kepada Yth. ${customer.name},

Tagihan internet Anda untuk bulan ini telah diterbitkan.

*Detail Tagihan:*
- Nomor Invoice: ${invoice.invoice_number}
- Jumlah: Rp ${invoice.amount.toLocaleString('id-ID')}
- Jatuh Tempo: ${new Date(invoice.due_date).toLocaleDateString('id-ID')}
- Paket: ${invoice.package_name || 'N/A'}

Silakan lakukan pembayaran sebelum tanggal jatuh tempo.

Terima kasih atas kepercayaan Anda menggunakan layanan kami.
        `.trim();

        return await this.sendMessage(customer.phone, message);
    }

    async sendPaymentReceipt(customer, invoice, payment) {
        const message = `
*KWITANSI PEMBAYARAN*

Kepada Yth. ${customer.name},

Pembayaran Anda telah diterima. Terima kasih!

*Detail Pembayaran:*
- Nomor Invoice: ${invoice.invoice_number}
- Jumlah Dibayar: Rp ${payment.amount.toLocaleString('id-ID')}
- Tanggal: ${new Date(payment.payment_date).toLocaleDateString('id-ID')}
- Metode: ${payment.payment_method || 'Transfer'}
- Referensi: ${payment.reference || '-'}

Status tagihan Anda sekarang: LUNAS

Terima kasih telah melakukan pembayaran tepat waktu.
        `.trim();

        return await this.sendMessage(customer.phone, message);
    }

    async sendReminder(customer, invoice) {
        const message = `
*PENGINGAT PEMBAYARAN*

Kepada Yth. ${customer.name},

Ini adalah pengingat bahwa tagihan internet Anda akan segera jatuh tempo.

*Detail Tagihan:*
- Nomor Invoice: ${invoice.invoice_number}
- Jumlah: Rp ${invoice.amount.toLocaleString('id-ID')}
- Jatuh Tempo: ${new Date(invoice.due_date).toLocaleDateString('id-ID')}

Mohon segera melakukan pembayaran untuk menghindari gangguan layanan.

Terima kasih.
        `.trim();

        return await this.sendMessage(customer.phone, message);
    }

    async sendSuspensionNotice(customer, invoice) {
        const message = `
*PERINGATAN PENGGUNAAN LAYANAN*

Kepada Yth. ${customer.name},

Tagihan Anda telah melewati batas jatuh tempo.

*Detail Tagihan:*
- Nomor Invoice: ${invoice.invoice_number}
- Jumlah: Rp ${invoice.amount.toLocaleString('id-ID')}
- Jatuh Tempo: ${new Date(invoice.due_date).toLocaleDateString('id-ID')}

Layanan Anda akan segera dihentikan jika pembayaran tidak dilakukan dalam 24 jam.

Hubungi kami untuk informasi lebih lanjut.
        `.trim();

        return await this.sendMessage(customer.phone, message);
    }
}

module.exports = WhatsAppService;
