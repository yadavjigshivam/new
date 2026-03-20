const puppeteer = require('puppeteer');
const path = require('path');
const numberToWords = require('./numberToWords');

/**
 * Generate a professional A4 PDF invoice using Puppeteer.
 * Returns a Buffer containing the PDF data.
 */
async function generateInvoicePDF(invoice, client, settings = {}) {
  const companyName = settings.company_name || 'KMLA Technologies';
  const companyAddress = settings.address || '';
  const companyPhone = settings.phone || '';
  const companyEmail = settings.email || '';
  const companyGST = settings.gst_number || '';
  const bankName = settings.bank_name || '';
  const bankAccount = settings.bank_account || '';
  const bankIFSC = settings.bank_ifsc || '';

  // Parse items from JSON
  const items = typeof invoice.items === 'string' ? JSON.parse(invoice.items) : invoice.items || [];

  // Format currency
  const formatCurrency = (val) => {
    const num = parseFloat(val) || 0;
    return '₹ ' + num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  // Format date
  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  // Status badge color
  const statusColors = {
    paid: '#06ffa5',
    unpaid: '#ff4d6d',
    overdue: '#ff4d6d',
    draft: '#8892a4',
    sent: '#00d4ff',
    cancelled: '#8892a4',
  };
  const statusColor = statusColors[invoice.status] || '#8892a4';

  // Build items HTML
  let itemsHtml = '';
  items.forEach((item, idx) => {
    itemsHtml += `
      <tr>
        <td style="text-align:center">${idx + 1}</td>
        <td>${item.description || ''}</td>
        <td style="text-align:center">${item.hsn_code || '—'}</td>
        <td style="text-align:center">${item.quantity || 0}</td>
        <td style="text-align:center">${item.unit || 'Nos'}</td>
        <td style="text-align:right">${formatCurrency(item.rate)}</td>
        <td style="text-align:right">${formatCurrency(item.amount)}</td>
      </tr>
    `;
  });

  const amountInWords = invoice.amount_in_words || numberToWords(parseFloat(invoice.total_amount) || 0);

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Segoe UI', 'Helvetica Neue', Arial, sans-serif;
      font-size: 13px;
      color: #1a1a2e;
      background: #fff;
      padding: 30px;
    }
    .invoice-container {
      max-width: 800px;
      margin: 0 auto;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding-bottom: 20px;
      border-bottom: 3px solid #00d4ff;
      margin-bottom: 25px;
    }
    .company-info h1 {
      font-size: 24px;
      color: #01040f;
      margin-bottom: 5px;
    }
    .company-info p {
      color: #555;
      font-size: 12px;
      line-height: 1.5;
    }
    .invoice-title {
      text-align: right;
    }
    .invoice-title h2 {
      font-size: 32px;
      color: #7c3aed;
      letter-spacing: 3px;
      font-weight: 800;
    }
    .invoice-title p {
      color: #555;
      font-size: 12px;
      margin-top: 3px;
    }
    .meta-section {
      display: flex;
      justify-content: space-between;
      margin-bottom: 25px;
    }
    .bill-to h3, .invoice-details h3 {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      color: #7c3aed;
      margin-bottom: 8px;
    }
    .bill-to p, .invoice-details p {
      font-size: 12px;
      line-height: 1.6;
      color: #333;
    }
    .invoice-details { text-align: right; }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 20px;
    }
    thead th {
      background: #7c3aed;
      color: #fff;
      padding: 10px 8px;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      font-weight: 600;
    }
    thead th:first-child { border-radius: 6px 0 0 0; }
    thead th:last-child { border-radius: 0 6px 0 0; }
    tbody td {
      padding: 10px 8px;
      border-bottom: 1px solid #eee;
      font-size: 12px;
    }
    tbody tr:nth-child(even) { background: #fafafe; }
    .totals-section {
      display: flex;
      justify-content: flex-end;
      margin-bottom: 20px;
    }
    .totals-table {
      width: 320px;
    }
    .totals-table tr td {
      padding: 6px 10px;
      font-size: 12px;
      border-bottom: 1px solid #f0f0f0;
    }
    .totals-table tr td:last-child { text-align: right; font-weight: 500; }
    .totals-table .total-row td {
      font-size: 16px;
      font-weight: 700;
      color: #7c3aed;
      border-top: 2px solid #7c3aed;
      border-bottom: 2px solid #7c3aed;
      padding: 10px;
    }
    .amount-words {
      background: #f5f3ff;
      padding: 12px 16px;
      border-radius: 6px;
      margin-bottom: 20px;
      font-style: italic;
      color: #555;
      font-size: 12px;
    }
    .status-payment {
      display: flex;
      justify-content: space-between;
      margin-bottom: 20px;
      padding: 12px 16px;
      background: #fafafe;
      border-radius: 6px;
    }
    .status-badge {
      display: inline-block;
      padding: 4px 14px;
      border-radius: 20px;
      font-weight: 600;
      font-size: 12px;
      color: #fff;
      text-transform: uppercase;
    }
    .terms-section {
      border-top: 1px solid #eee;
      padding-top: 15px;
      margin-bottom: 15px;
    }
    .terms-section h4 {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: #7c3aed;
      margin-bottom: 6px;
    }
    .terms-section p {
      font-size: 11px;
      color: #666;
      line-height: 1.6;
      white-space: pre-line;
    }
    .bank-details {
      background: #f5f3ff;
      padding: 12px 16px;
      border-radius: 6px;
      margin-bottom: 15px;
    }
    .bank-details h4 {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: #7c3aed;
      margin-bottom: 6px;
    }
    .bank-details p { font-size: 12px; color: #333; line-height: 1.6; }
    .footer {
      text-align: center;
      padding-top: 15px;
      border-top: 1px solid #eee;
      color: #999;
      font-size: 11px;
    }
  </style>
</head>
<body>
  <div class="invoice-container">
    <!-- Header -->
    <div class="header">
      <div class="company-info">
        <h1>${companyName}</h1>
        <p>${companyAddress}</p>
        ${companyGST ? `<p><strong>GST:</strong> ${companyGST}</p>` : ''}
        ${companyPhone ? `<p><strong>Phone:</strong> ${companyPhone}</p>` : ''}
        ${companyEmail ? `<p><strong>Email:</strong> ${companyEmail}</p>` : ''}
      </div>
      <div class="invoice-title">
        <h2>INVOICE</h2>
        <p>${invoice.invoice_number}</p>
      </div>
    </div>

    <!-- Meta -->
    <div class="meta-section">
      <div class="bill-to">
        <h3>Bill To</h3>
        <p><strong>${client.name || ''}</strong></p>
        ${client.company_name ? `<p>${client.company_name}</p>` : ''}
        ${client.address ? `<p>${client.address}</p>` : ''}
        ${client.city ? `<p>${client.city}${client.state ? ', ' + client.state : ''}${client.pincode ? ' - ' + client.pincode : ''}</p>` : ''}
        ${client.gst_number ? `<p><strong>GST:</strong> ${client.gst_number}</p>` : ''}
        ${client.email ? `<p>${client.email}</p>` : ''}
        ${client.phone ? `<p>${client.phone}</p>` : ''}
      </div>
      <div class="invoice-details">
        <h3>Invoice Details</h3>
        <p><strong>Invoice #:</strong> ${invoice.invoice_number}</p>
        <p><strong>Date:</strong> ${formatDate(invoice.invoice_date)}</p>
        <p><strong>Due Date:</strong> ${formatDate(invoice.due_date)}</p>
      </div>
    </div>

    <!-- Items Table -->
    <table>
      <thead>
        <tr>
          <th style="width:5%">#</th>
          <th style="width:35%">Description</th>
          <th style="width:10%">HSN</th>
          <th style="width:8%">Qty</th>
          <th style="width:8%">Unit</th>
          <th style="width:15%">Rate</th>
          <th style="width:19%">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${itemsHtml}
      </tbody>
    </table>

    <!-- Totals -->
    <div class="totals-section">
      <table class="totals-table">
        <tr><td>Subtotal</td><td>${formatCurrency(invoice.subtotal)}</td></tr>
        ${parseFloat(invoice.discount_amount) > 0 ? `<tr><td>Discount (${invoice.discount_percent}%)</td><td>-${formatCurrency(invoice.discount_amount)}</td></tr>` : ''}
        ${parseFloat(invoice.cgst_amount) > 0 ? `<tr><td>CGST (${invoice.cgst_percent}%)</td><td>${formatCurrency(invoice.cgst_amount)}</td></tr>` : ''}
        ${parseFloat(invoice.sgst_amount) > 0 ? `<tr><td>SGST (${invoice.sgst_percent}%)</td><td>${formatCurrency(invoice.sgst_amount)}</td></tr>` : ''}
        ${parseFloat(invoice.igst_amount) > 0 ? `<tr><td>IGST (${invoice.igst_percent}%)</td><td>${formatCurrency(invoice.igst_amount)}</td></tr>` : ''}
        <tr class="total-row"><td>TOTAL AMOUNT</td><td>${formatCurrency(invoice.total_amount)}</td></tr>
      </table>
    </div>

    <!-- Amount in Words -->
    <div class="amount-words">
      <strong>Amount in Words:</strong> ${amountInWords}
    </div>

    <!-- Status & Payment -->
    <div class="status-payment">
      <div>
        <strong>Payment Status:</strong>
        <span class="status-badge" style="background:${statusColor}">
          ${invoice.status.toUpperCase()}${invoice.status === 'paid' ? ' ✓' : ''}
        </span>
      </div>
      <div>
        ${invoice.payment_method ? `<strong>Method:</strong> ${invoice.payment_method}` : ''}
        ${invoice.payment_date ? ` | <strong>Date:</strong> ${formatDate(invoice.payment_date)}` : ''}
      </div>
    </div>

    <!-- Bank Details -->
    ${bankName ? `
    <div class="bank-details">
      <h4>Bank Details</h4>
      <p><strong>Bank:</strong> ${bankName}</p>
      <p><strong>Account:</strong> ${bankAccount}</p>
      <p><strong>IFSC:</strong> ${bankIFSC}</p>
    </div>
    ` : ''}

    <!-- Terms -->
    ${invoice.terms ? `
    <div class="terms-section">
      <h4>Terms & Conditions</h4>
      <p>${invoice.terms}</p>
    </div>
    ` : ''}

    ${invoice.notes ? `
    <div class="terms-section">
      <h4>Notes</h4>
      <p>${invoice.notes}</p>
    </div>
    ` : ''}

    <!-- Footer -->
    <div class="footer">
      <p>Thank you for your business!</p>
      <p>${companyName} | ${companyEmail} | ${companyPhone}</p>
    </div>
  </div>
</body>
</html>`;

  // Launch Puppeteer and generate PDF
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'networkidle0' });

  const pdfBuffer = await page.pdf({
    format: 'A4',
    printBackground: true,
    margin: { top: '10mm', right: '10mm', bottom: '10mm', left: '10mm' },
  });

  await browser.close();

  return pdfBuffer;
}

module.exports = generateInvoicePDF;
