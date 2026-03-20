const { Invoice, Client } = require('../models');
const { Op, fn, col, literal } = require('sequelize');
const sequelize = require('../config/database');

exports.getStats = async (req, res) => {
  try {
    // Total revenue (paid invoices)
    const totalRevenue = await Invoice.sum('total_amount', {
      where: { status: 'paid' },
    }) || 0;

    // This month's revenue
    const now = new Date();
    const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const thisMonthRevenue = await Invoice.sum('total_amount', {
      where: {
        status: 'paid',
        payment_date: { [Op.gte]: firstOfMonth },
      },
    }) || 0;

    // Total invoices
    const totalInvoices = await Invoice.count();

    // Paid invoices
    const paidInvoices = await Invoice.count({ where: { status: 'paid' } });

    // Pending amount (unpaid + sent + overdue)
    const pendingAmount = await Invoice.sum('total_amount', {
      where: { status: { [Op.in]: ['unpaid', 'sent', 'overdue'] } },
    }) || 0;

    // Overdue count
    const overdueCount = await Invoice.count({ where: { status: 'overdue' } });

    // Total clients
    const totalClients = await Client.count();

    // Recent 5 invoices
    const recentInvoices = await Invoice.findAll({
      limit: 5,
      order: [['created_at', 'DESC']],
      include: [{ association: 'client', attributes: ['name', 'company_name'] }],
    });

    // Top clients by revenue
    const topClients = await Invoice.findAll({
      attributes: [
        'client_id',
        [fn('SUM', col('total_amount')), 'revenue'],
      ],
      where: { status: 'paid' },
      group: ['client_id'],
      order: [[literal('revenue'), 'DESC']],
      limit: 5,
      include: [{ association: 'client', attributes: ['name', 'company_name'] }],
    });

    res.json({
      totalRevenue,
      thisMonthRevenue,
      totalInvoices,
      paidInvoices,
      pendingAmount,
      overdueCount,
      totalClients,
      recentInvoices,
      topClients,
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard stats.' });
  }
};
