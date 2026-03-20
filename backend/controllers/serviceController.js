const { Service } = require('../models');

// Public: list active services
exports.listPublic = async (req, res) => {
  try {
    const services = await Service.findAll({
      where: { is_active: true },
      order: [['display_order', 'ASC']],
    });
    res.json({ services });
  } catch (error) {
    console.error('List services error:', error);
    res.status(500).json({ error: 'Failed to fetch services.' });
  }
};

// Admin: list all services
exports.listAll = async (req, res) => {
  try {
    const services = await Service.findAll({ order: [['display_order', 'ASC']] });
    res.json({ services });
  } catch (error) {
    console.error('List all services error:', error);
    res.status(500).json({ error: 'Failed to fetch services.' });
  }
};

exports.getById = async (req, res) => {
  try {
    const service = await Service.findByPk(req.params.id);
    if (!service) return res.status(404).json({ error: 'Service not found.' });
    res.json({ service });
  } catch (error) {
    console.error('Get service error:', error);
    res.status(500).json({ error: 'Failed to fetch service.' });
  }
};

exports.create = async (req, res) => {
  try {
    const { name, icon_emoji, short_desc, long_desc, features, display_order, is_active } = req.body;
    if (!name) return res.status(400).json({ error: 'Service name is required.' });

    const service = await Service.create({
      name, icon_emoji, short_desc, long_desc,
      features: features || [],
      display_order: display_order || 0,
      is_active: is_active !== undefined ? is_active : true,
    });

    res.status(201).json({ service });
  } catch (error) {
    console.error('Create service error:', error);
    res.status(500).json({ error: 'Failed to create service.' });
  }
};

exports.update = async (req, res) => {
  try {
    const service = await Service.findByPk(req.params.id);
    if (!service) return res.status(404).json({ error: 'Service not found.' });

    await service.update(req.body);
    res.json({ service });
  } catch (error) {
    console.error('Update service error:', error);
    res.status(500).json({ error: 'Failed to update service.' });
  }
};

exports.delete = async (req, res) => {
  try {
    const service = await Service.findByPk(req.params.id);
    if (!service) return res.status(404).json({ error: 'Service not found.' });

    await service.destroy();
    res.json({ message: 'Service deleted successfully.' });
  } catch (error) {
    console.error('Delete service error:', error);
    res.status(500).json({ error: 'Failed to delete service.' });
  }
};
