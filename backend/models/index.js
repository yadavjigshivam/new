const User = require('./User');
const Client = require('./Client');
const Invoice = require('./Invoice');
const Service = require('./Service');
const Portfolio = require('./Portfolio');
const Testimonial = require('./Testimonial');
const Contact = require('./Contact');
const Setting = require('./Setting');

// ──────────────────────────────────────────────
// Associations
// ──────────────────────────────────────────────

// Invoice belongs to Client
Client.hasMany(Invoice, { foreignKey: 'client_id', as: 'invoices' });
Invoice.belongsTo(Client, { foreignKey: 'client_id', as: 'client' });

// Invoice created by User
User.hasMany(Invoice, { foreignKey: 'created_by', as: 'invoices' });
Invoice.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

module.exports = {
  User,
  Client,
  Invoice,
  Service,
  Portfolio,
  Testimonial,
  Contact,
  Setting,
};
