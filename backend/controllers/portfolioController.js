const { Portfolio } = require('../models');

// Public: list active portfolio projects
exports.listPublic = async (req, res) => {
  try {
    const { category } = req.query;
    const where = { is_active: true };
    if (category && category !== 'All') where.category = category;

    const projects = await Portfolio.findAll({
      where,
      order: [['display_order', 'ASC']],
    });
    res.json({ projects });
  } catch (error) {
    console.error('List portfolio error:', error);
    res.status(500).json({ error: 'Failed to fetch portfolio.' });
  }
};

// Admin: list all
exports.listAll = async (req, res) => {
  try {
    const projects = await Portfolio.findAll({ order: [['display_order', 'ASC']] });
    res.json({ projects });
  } catch (error) {
    console.error('List all portfolio error:', error);
    res.status(500).json({ error: 'Failed to fetch portfolio.' });
  }
};

exports.getById = async (req, res) => {
  try {
    const project = await Portfolio.findByPk(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found.' });
    res.json({ project });
  } catch (error) {
    console.error('Get portfolio error:', error);
    res.status(500).json({ error: 'Failed to fetch project.' });
  }
};

exports.create = async (req, res) => {
  try {
    const { title, category, description, tech_stack, project_url, display_order, is_featured, is_active } = req.body;
    if (!title) return res.status(400).json({ error: 'Project title is required.' });

    const image_path = req.file ? `/uploads/portfolio/${req.file.filename}` : null;

    const project = await Portfolio.create({
      title, category, description,
      tech_stack: tech_stack || [],
      image_path,
      project_url,
      display_order: display_order || 0,
      is_featured: is_featured || false,
      is_active: is_active !== undefined ? is_active : true,
    });

    res.status(201).json({ project });
  } catch (error) {
    console.error('Create portfolio error:', error);
    res.status(500).json({ error: 'Failed to create project.' });
  }
};

exports.update = async (req, res) => {
  try {
    const project = await Portfolio.findByPk(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found.' });

    const updateData = { ...req.body };
    if (req.file) {
      updateData.image_path = `/uploads/portfolio/${req.file.filename}`;
    }

    await project.update(updateData);
    res.json({ project });
  } catch (error) {
    console.error('Update portfolio error:', error);
    res.status(500).json({ error: 'Failed to update project.' });
  }
};

exports.delete = async (req, res) => {
  try {
    const project = await Portfolio.findByPk(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found.' });

    await project.destroy();
    res.json({ message: 'Project deleted successfully.' });
  } catch (error) {
    console.error('Delete portfolio error:', error);
    res.status(500).json({ error: 'Failed to delete project.' });
  }
};
