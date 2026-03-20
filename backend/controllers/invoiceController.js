const { Invoice, Client, Setting } = require('../models');
const { Op, fn, col, literal } = require('sequelize');
const generateInvoiceNumber = require('../utils/invoiceNumber');
const numberToWords = require('../utils/numberToWords');
const generateInvoicePDF = require('../utils/invoicePDF');

// Helper: get all settings as a flat object
async function getSettingsMap() {
  const rows = await Setting.findAll();
  const map = {};
  rows.forEach((r) => { map[r.key] = r.value; });
  return map;
}

exports.list = async (req, res) => {
  try {
    const { status, client_id, date_from, date_to, search, page = 1, limit = 10 } = req.query;
    const where = {};

    if (status) where.status = status;
    if (client_id) where.client_id = client_id;
    if (date_from || date_to) {
      where.invoice_date = {};
      if (date_from) where.invoice_date[Op.gte] = date_from;
      if (date_to) where.invoice_date[Op.lte] = date_to;
    }
    if (search) {
      where[Op.or] = [
        { invoice_number: { [Op.like]: `%${search}%` } },
        { '$client.name$': { [Op.like]: `%${search}%` } },
        { '$client.company_name$': { [Op.like]: `%${search}%` } },
      ];
    }

    const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);

    const { count, rows } = await Invoice.findAndCountAll({
      where,
      include: [{ association: 'client', attributes: ['name', 'company_name', 'email'] }],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit, 10),
      offset,
      subQuery: false,
    });

    res.json({
      invoices: rows,
      total: count,
      page: parseInt(page, 10),
      totalPages: Math.ceil(count / parseInt(limit, 10)),
    });
  } catch (error) {
    console.error('List invoices error:', error);
    res.status(500).json({ error: 'Failed to fetch invoices.' });
  }
};

exports.getById = async (req, res) => {
  try {
    const invoice = await Invoice.findByPk(req.params.id, {
      include: [
        { association: 'client' },
        { association: 'creator', attributes: ['name', 'email'] },
      ],
    });
    if (!invoice) return res.status(404).json({ error: 'Invoice not found.' });
    res.json({ invoice });
  } catch (error) {
    console.error('Get invoice error:', error);
    res.status(500).json({ error: 'Failed to fetch invoice.' });
  }
};

exports.create = async (req, res) => {
  try {
    const {
      client_id, invoice_date, due_date, items,
      discount_percent = 0,
      cgst_percent = 9, sgst_percent = 9, igst_percent = 0,
      status = 'draft', payment_method, payment_date,
      notes, terms,
    } = req.body;

    if (!client_id || !invoice_date || !due_date || !items || !items.length) {
      return res.status(400).json({ error: 'Client, dates, and at least one item are required.' });
    }

    // Get prefix from settings
    const settings = await getSettingsMap();
    const prefix = settings.invoice_prefix || 'KMLA';

    const invoice_number = await generateInvoiceNumber(prefix);

    // Calculate totals
    const parsedItems = items.map((item) => ({
      description: item.description || '',
      hsn_code: item.hsn_code || '',
      quantity: parseFloat(item.quantity) || 0,
      unit: item.unit || 'Nos',
      rate: parseFloat(item.rate) || 0,
      amount: (parseFloat(item.quantity) || 0) * (parseFloat(item.rate) || 0),
    }));

    const subtotal = parsedItems.reduce((sum, item) => sum + item.amount, 0);
    const discountPct = parseFloat(discount_percent) || 0;
    const discount_amount = (subtotal * discountPct) / 100;
    const taxableAmount = subtotal - discount_amount;

    let cgst_amount = 0, sgst_amount = 0, igst_amount = 0;
    const igstPct = parseFloat(igst_percent) || 0;

    if (igstPct > 0) {
      igst_amount = (taxableAmount * igstPct) / 100;
    } else {
      cgst_amount = (taxableAmount * (parseFloat(cgst_percent) || 0)) / 100;
      sgst_amount = (taxableAmount * (parseFloat(sgst_percent) || 0)) / 100;
    }

    const total_amount = taxableAmount + cgst_amount + sgst_amount + igst_amount;
    const amount_in_words = numberToWords(total_amount);

    // Use default terms from settings if not provided
    const finalTerms = terms || settings.invoice_terms || '';

    const invoice = await Invoice.create({
      invoice_number,
      client_id,
      invoice_date,
      due_date,
      items: parsedItems,
      subtotal,
      discount_percent: discountPct,
      discount_amount,
      cgst_percent: igstPct > 0 ? 0 : (parseFloat(cgst_percent) || 9),
      sgst_percent: igstPct > 0 ? 0 : (parseFloat(sgst_percent) || 9),
      igst_percent: igstPct,
      cgst_amount,
      sgst_amount,
      igst_amount,
      total_amount,
      amount_in_words,
      status,
      payment_method: payment_method || null,
      payment_date: payment_date || null,
      notes: notes || null,
      terms: finalTerms,
      created_by: req.user.id,
    });

    // Update client's total_projects
    await Client.increment('total_projects', { by: 1, where: { id: client_id } });
    if (status === 'paid') {
      await Client.increment('total_paid', { by: total_amount, where: { id: client_id } });
    }

    const fullInvoice = await Invoice.findByPk(invoice.id, {
      include: [{ association: 'client' }],
    });

    res.status(201).json({ invoice: fullInvoice });
  } catch (error) {
    console.error('Create invoice error:', error);
    res.status(500).json({ error: 'Failed to create invoice.' });
  }
};

exports.update = async (req, res) => {
  try {
    const invoice = await Invoice.findByPk(req.params.id);
    if (!invoice) return res.status(404).json({ error: 'Invoice not found.' });

    const {
      client_id, invoice_date, due_date, items,
      discount_percent, cgst_percent, sgst_percent, igst_percent,
      status, payment_method, payment_date, notes, terms,
    } = req.body;

    // Recalculate if items are provided
    let updateData = { ...req.body };

    if (items && items.length > 0) {
      const parsedItems = items.map((item) => ({
        description: item.description || '',
        hsn_code: item.hsn_code || '',
        quantity: parseFloat(item.quantity) || 0,
        unit: item.unit || 'Nos',
        rate: parseFloat(item.rate) || 0,
        amount: (parseFloat(item.quantity) || 0) * (parseFloat(item.rate) || 0),
      }));

      const subtotal = parsedItems.reduce((sum, item) => sum + item.amount, 0);
      const discountPct = parseFloat(discount_percent) || 0;
      const discount_amount = (subtotal * discountPct) / 100;
      const taxableAmount = subtotal - discount_amount;

      let cgst_amount = 0, sgst_amount = 0, igst_amount = 0;
      const igstPct = parseFloat(igst_percent) || 0;

      if (igstPct > 0) {
        igst_amount = (taxableAmount * igstPct) / 100;
      } else {
        cgst_amount = (taxableAmount * (parseFloat(cgst_percent) || parseFloat(invoice.cgst_percent) || 0)) / 100;
        sgst_amount = (taxableAmount * (parseFloat(sgst_percent) || parseFloat(invoice.sgst_percent) || 0)) / 100;
      }

      const total_amount = taxableAmount + cgst_amount + sgst_amount + igst_amount;

      updateData = {
        ...updateData,
        items: parsedItems,
        subtotal,
        discount_amount,
        cgst_amount,
        sgst_amount,
        igst_amount,
        total_amount,
        amount_in_words: numberToWords(total_amount),
      };
    }

    // Track payment status changes for client totals
    const oldStatus = invoice.status;
    const newStatus = updateData.status || oldStatus;
    const oldAmount = parseFloat(invoice.total_amount) || 0;
    const newAmount = parseFloat(updateData.total_amount) || oldAmount;

    await invoice.update(updateData);

    // Update client paid totals if status changed
    if (oldStatus !== 'paid' && newStatus === 'paid') {
      await Client.increment('total_paid', { by: newAmount, where: { id: invoice.client_id } });
    } else if (oldStatus === 'paid' && newStatus !== 'paid') {
      await Client.decrement('total_paid', { by: oldAmount, where: { id: invoice.client_id } });
    }

    const updatedInvoice = await Invoice.findByPk(invoice.id, {
      include: [{ association: 'client' }],
    });

    res.json({ invoice: updatedInvoice });
  } catch (error) {
    console.error('Update invoice error:', error);
    res.status(500).json({ error: 'Failed to update invoice.' });
  }
};

exports.delete = async (req, res) => {
  try {
    const invoice = await Invoice.findByPk(req.params.id);
    if (!invoice) return res.status(404).json({ error: 'Invoice not found.' });

    // Revert client stats
    await Client.decrement('total_projects', { by: 1, where: { id: invoice.client_id } });
    if (invoice.status === 'paid') {
      const amt = parseFloat(invoice.total_amount) || 0;
      await Client.decrement('total_paid', { by: amt, where: { id: invoice.client_id } });
    }

    await invoice.destroy();
    res.json({ message: 'Invoice deleted successfully.' });
  } catch (error) {
    console.error('Delete invoice error:', error);
    res.status(500).json({ error: 'Failed to delete invoice.' });
  }
};

exports.getPDF = async (req, res) => {
  try {
    const invoice = await Invoice.findByPk(req.params.id, {
      include: [{ association: 'client' }],
    });
    if (!invoice) return res.status(404).json({ error: 'Invoice not found.' });

    const settings = await getSettingsMap();
    const pdfBuffer = await generateInvoicePDF(invoice, invoice.client, settings);

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${invoice.invoice_number}.pdf"`,
      'Content-Length': pdfBuffer.length,
    });
    res.send(pdfBuffer);
  } catch (error) {
    console.error('PDF generation error:', error);
    res.status(500).json({ error: 'Failed to generate PDF.' });
  }
};

exports.changeStatus = async (req, res) => {
  try {
    const invoice = await Invoice.findByPk(req.params.id);
    if (!invoice) return res.status(404).json({ error: 'Invoice not found.' });

    const { status, payment_method, payment_date } = req.body;
    if (!status) return res.status(400).json({ error: 'Status is required.' });

    const oldStatus = invoice.status;
    const amount = parseFloat(invoice.total_amount) || 0;

    const updateData = { status };
    if (status === 'paid') {
      updateData.payment_method = payment_method || invoice.payment_method;
      updateData.payment_date = payment_date || new Date();
    }

    await invoice.update(updateData);

    // Update client paid totals
    if (oldStatus !== 'paid' && status === 'paid') {
      await Client.increment('total_paid', { by: amount, where: { id: invoice.client_id } });
    } else if (oldStatus === 'paid' && status !== 'paid') {
      await Client.decrement('total_paid', { by: amount, where: { id: invoice.client_id } });
    }

    res.json({ invoice, message: `Status changed to ${status}.` });
  } catch (error) {
    console.error('Change status error:', error);
    res.status(500).json({ error: 'Failed to change status.' });
  }
};

exports.monthlyStats = async (req, res) => {
  try {
    // Last 12 months revenue
    const months = [];
    const now = new Date();

    for (let i = 11; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      const monthStr = date.toLocaleString('en-US', { month: 'short' });

      const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
      const endDate = new Date(year, month, 0); // last day of month
      const endDateStr = `${year}-${String(month).padStart(2, '0')}-${String(endDate.getDate()).padStart(2, '0')}`;

      const revenue = await Invoice.sum('total_amount', {
        where: {
          status: 'paid',
          payment_date: { [Op.between]: [startDate, endDateStr] },
        },
      }) || 0;

      const invoiceCount = await Invoice.count({
        where: {
          invoice_date: { [Op.between]: [startDate, endDateStr] },
        },
      });

      months.push({
        month: `${monthStr} ${year}`,
        revenue,
        invoiceCount,
      });
    }

    res.json({ monthly: months });
  } catch (error) {
    console.error('Monthly stats error:', error);
    res.status(500).json({ error: 'Failed to fetch monthly stats.' });
  }
};
