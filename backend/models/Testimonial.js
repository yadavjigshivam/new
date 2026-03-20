const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Testimonial = sequelize.define('Testimonial', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  client_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  client_role: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  client_company: {
    type: DataTypes.STRING(200),
    allowNull: true,
  },
  avatar_initials: {
    type: DataTypes.STRING(5),
    allowNull: true,
  },
  rating: {
    type: DataTypes.INTEGER,
    defaultValue: 5,
    validate: { min: 1, max: 5 },
  },
  review_text: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  display_order: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
}, {
  tableName: 'testimonials',
  updatedAt: false,
});

module.exports = Testimonial;
