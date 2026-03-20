const { Contact } = require('../models');
const { Op } = require('sequelize');

// Public: submit contact form
exports.submit = async (req, res) => {
  try {
    const { name, email, phone, service_interest, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email, and message are required.' });
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }

    const contact = await Contact.create({
      name, email, phone,
      service_interest: service_interest || null,
      message,
    });

    res.status(201).json({ message: 'Thank you! Your message has been received. We\'ll get back to you within 24 hours.' });
  } catch (error) {
    console.error('Submit contact error:', error);
    res.status(500).json({ error: 'Failed to submit message.' });
  }
};

// Admin: list all contacts
exports.list = async (req, res) => {
  try {
    const { status, search, page = 1, limit = 10 } = req.query;
    const where = {};

    if (status) where.status = status;
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
        { message: { [Op.like]: `%${search}%` } },
      ];
    }

    const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);

    const { count, rows } = await Contact.findAndCountAll({
      where,
      order: [['created_at', 'DESC']],
      limit: parseInt(limit, 10),
      offset,
    });

    // Count unread
    const unreadCount = await Contact.count({ where: { status: 'new' } });

    res.json({
      contacts: rows,
      total: count,
      unreadCount,
      page: parseInt(page, 10),
      totalPages: Math.ceil(count / parseInt(limit, 10)),
    });
  } catch (error) {
    console.error('List contacts error:', error);
    res.status(500).json({ error: 'Failed to fetch contacts.' });
  }
};

// Admin: mark as read
exports.markRead = async (req, res) => {
  try {
    const contact = await Contact.findByPk(req.params.id);
    if (!contact) return res.status(404).json({ error: 'Contact not found.' });

    await contact.update({ status: 'read' });
    res.json({ contact, message: 'Marked as read.' });
  } catch (error) {
    console.error('Mark read error:', error);
    res.status(500).json({ error: 'Failed to update contact.' });
  }
};

// Admin: delete contact
exports.delete = async (req, res) => {
  try {
    const contact = await Contact.findByPk(req.params.id);
    if (!contact) return res.status(404).json({ error: 'Contact not found.' });

    await contact.destroy();
    res.json({ message: 'Contact deleted successfully.' });
  } catch (error) {
    console.error('Delete contact error:', error);
    res.status(500).json({ error: 'Failed to delete contact.' });
  }
};
