const { Setting } = require('../models');
const path = require('path');
const fs = require('fs');

// Get all settings as key-value pairs
exports.getAll = async (req, res) => {
  try {
    const settings = await Setting.findAll();
    const result = {};
    settings.forEach((s) => { result[s.key] = s.value; });
    res.json({ settings: result });
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({ error: 'Failed to fetch settings.' });
  }
};

// Update settings (bulk upsert)
exports.update = async (req, res) => {
  try {
    const updates = req.body; // { key1: value1, key2: value2, ... }

    if (!updates || typeof updates !== 'object') {
      return res.status(400).json({ error: 'Invalid settings data.' });
    }

    for (const [key, value] of Object.entries(updates)) {
      await Setting.upsert({ key, value: String(value) });
    }

    // Return updated settings
    const settings = await Setting.findAll();
    const result = {};
    settings.forEach((s) => { result[s.key] = s.value; });

    res.json({ settings: result, message: 'Settings updated successfully.' });
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({ error: 'Failed to update settings.' });
  }
};

// Upload logo
exports.uploadLogo = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded.' });
    }

    // Copy to frontend assets as logo.png
    const assetsDir = path.join(__dirname, '..', '..', 'frontend', 'assets');
    if (!fs.existsSync(assetsDir)) {
      fs.mkdirSync(assetsDir, { recursive: true });
    }

    const destPath = path.join(assetsDir, 'logo.png');
    fs.copyFileSync(req.file.path, destPath);

    // Save path in settings
    await Setting.upsert({ key: 'logo_path', value: '/assets/logo.png' });

    res.json({
      message: 'Logo uploaded successfully.',
      path: '/assets/logo.png',
    });
  } catch (error) {
    console.error('Upload logo error:', error);
    res.status(500).json({ error: 'Failed to upload logo.' });
  }
};
