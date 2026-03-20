const { Testimonial } = require('../models');

// Public: list active testimonials
exports.listPublic = async (req, res) => {
  try {
    const testimonials = await Testimonial.findAll({
      where: { is_active: true },
      order: [['display_order', 'ASC']],
    });
    res.json({ testimonials });
  } catch (error) {
    console.error('List testimonials error:', error);
    res.status(500).json({ error: 'Failed to fetch testimonials.' });
  }
};

// Admin: list all
exports.listAll = async (req, res) => {
  try {
    const testimonials = await Testimonial.findAll({ order: [['display_order', 'ASC']] });
    res.json({ testimonials });
  } catch (error) {
    console.error('List all testimonials error:', error);
    res.status(500).json({ error: 'Failed to fetch testimonials.' });
  }
};

exports.getById = async (req, res) => {
  try {
    const testimonial = await Testimonial.findByPk(req.params.id);
    if (!testimonial) return res.status(404).json({ error: 'Testimonial not found.' });
    res.json({ testimonial });
  } catch (error) {
    console.error('Get testimonial error:', error);
    res.status(500).json({ error: 'Failed to fetch testimonial.' });
  }
};

exports.create = async (req, res) => {
  try {
    const { client_name, client_role, client_company, avatar_initials, rating, review_text, display_order, is_active } = req.body;
    if (!client_name || !review_text) {
      return res.status(400).json({ error: 'Client name and review text are required.' });
    }

    const testimonial = await Testimonial.create({
      client_name,
      client_role,
      client_company,
      avatar_initials: avatar_initials || client_name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase(),
      rating: rating || 5,
      review_text,
      display_order: display_order || 0,
      is_active: is_active !== undefined ? is_active : true,
    });

    res.status(201).json({ testimonial });
  } catch (error) {
    console.error('Create testimonial error:', error);
    res.status(500).json({ error: 'Failed to create testimonial.' });
  }
};

exports.update = async (req, res) => {
  try {
    const testimonial = await Testimonial.findByPk(req.params.id);
    if (!testimonial) return res.status(404).json({ error: 'Testimonial not found.' });

    await testimonial.update(req.body);
    res.json({ testimonial });
  } catch (error) {
    console.error('Update testimonial error:', error);
    res.status(500).json({ error: 'Failed to update testimonial.' });
  }
};

exports.delete = async (req, res) => {
  try {
    const testimonial = await Testimonial.findByPk(req.params.id);
    if (!testimonial) return res.status(404).json({ error: 'Testimonial not found.' });

    await testimonial.destroy();
    res.json({ message: 'Testimonial deleted successfully.' });
  } catch (error) {
    console.error('Delete testimonial error:', error);
    res.status(500).json({ error: 'Failed to delete testimonial.' });
  }
};
