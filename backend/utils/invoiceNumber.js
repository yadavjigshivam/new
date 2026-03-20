const { Invoice } = require('../models');
const { Op } = require('sequelize');

/**
 * Generate the next invoice number in format: KMLA-YYYY-XXXX
 * e.g., KMLA-2025-0001, KMLA-2025-0002, etc.
 * Resets sequence per year based on the invoice_number prefix.
 */
async function generateInvoiceNumber(prefix = 'KMLA') {
  const year = new Date().getFullYear();
  const pattern = `${prefix}-${year}-%`;

  // Find the latest invoice number for this year
  const lastInvoice = await Invoice.findOne({
    where: {
      invoice_number: { [Op.like]: pattern },
    },
    order: [['invoice_number', 'DESC']],
    attributes: ['invoice_number'],
  });

  let nextNum = 1;

  if (lastInvoice) {
    // Extract the numeric suffix: KMLA-2025-0042 → 42
    const parts = lastInvoice.invoice_number.split('-');
    const lastNum = parseInt(parts[parts.length - 1], 10);
    if (!isNaN(lastNum)) {
      nextNum = lastNum + 1;
    }
  }

  // Pad to 4 digits
  const padded = String(nextNum).padStart(4, '0');
  return `${prefix}-${year}-${padded}`;
}

module.exports = generateInvoiceNumber;
