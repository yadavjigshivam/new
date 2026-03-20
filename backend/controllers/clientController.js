const { Client, Invoice } = require('../models');
const { Op } = require('sequelize');

exports.list = async (req, res) => {
  try {
    const { search, status, page = 1, limit = 10 } = req.query;
    const where = {};

    if (status) where.status = status;
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
        { company_name: { [Op.like]: `%${search}%` } },
        { phone: { [Op.like]: `%${search}%` } },
      ];
    }

    const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);

    const { count, rows } = await Client.findAndCountAll({
      where,
      order: [['created_at', 'DESC']],
      limit: parseInt(limit, 10),
      offset,
    });

    res.json({
      clients: rows,
      total: count,
      page: parseInt(page, 10),
      totalPages: Math.ceil(count / parseInt(limit, 10)),
    });
  } catch (error) {
    console.error('List clients error:', error);
    res.status(500).json({ error: 'Failed to fetch clients.' });
  }
};

exports.getById = async (req, res) => {
  try {
    const client = await Client.findByPk(req.params.id, {
      include: [{
        association: 'invoices',
        order: [['created_at', 'DESC']],
      }],
    });
    if (!client) return res.status(404).json({ error: 'Client not found.' });

    // Calculate stats
    const invoices = client.invoices || [];
    const totalInvoices = invoices.length;
    const totalPaid = invoices
      .filter((inv) => inv.status === 'paid')
      .reduce((sum, inv) => sum + (parseFloat(inv.total_amount) || 0), 0);
    const pendingAmount = invoices
      .filter((inv) => ['unpaid', 'sent', 'overdue'].includes(inv.status))
      .reduce((sum, inv) => sum + (parseFloat(inv.total_amount) || 0), 0);
    const lastInvoice = invoices.length > 0 ? invoices[0].created_at : null;

    res.json({
      client,
      stats: { totalInvoices, totalPaid, pendingAmount, lastInvoice },
    });
  } catch (error) {
    console.error('Get client error:', error);
    res.status(500).json({ error: 'Failed to fetch client.' });
  }
};

exports.create = async (req, res) => {
  try {
    const { name, email, phone, company_name, address, city, state, pincode, gst_number, notes, status } = req.body;

    if (!name) return res.status(400).json({ error: 'Client name is required.' });

    // Check duplicate email
    if (email) {
      const existing = await Client.findOne({ where: { email } });
      if (existing) return res.status(400).json({ error: 'A client with this email already exists.' });
    }

    const client = await Client.create({
      name, email, phone, company_name, address,
      city, state, pincode, gst_number, notes,
      status: status || 'active',
    });

    res.status(201).json({ client });
  } catch (error) {
    console.error('Create client error:', error);
    res.status(500).json({ error: 'Failed to create client.' });
  }
};

exports.update = async (req, res) => {
  try {
    const client = await Client.findByPk(req.params.id);
    if (!client) return res.status(404).json({ error: 'Client not found.' });

    // Check duplicate email if changed
    if (req.body.email && req.body.email !== client.email) {
      const existing = await Client.findOne({ where: { email: req.body.email } });
      if (existing) return res.status(400).json({ error: 'A client with this email already exists.' });
    }

    await client.update(req.body);
    res.json({ client });
  } catch (error) {
    console.error('Update client error:', error);
    res.status(500).json({ error: 'Failed to update client.' });
  }
};

exports.delete = async (req, res) => {
  try {
    const client = await Client.findByPk(req.params.id);
    if (!client) return res.status(404).json({ error: 'Client not found.' });

    // Check if client has invoices
    const invoiceCount = await Invoice.count({ where: { client_id: client.id } });
    if (invoiceCount > 0) {
      return res.status(400).json({
        error: `Cannot delete client with ${invoiceCount} existing invoice(s). Delete invoices first.`,
      });
    }

    await client.destroy();
    res.json({ message: 'Client deleted successfully.' });
  } catch (error) {
    console.error('Delete client error:', error);
    res.status(500).json({ error: 'Failed to delete client.' });
  }
};
