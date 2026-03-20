require('dotenv').config({ path: __dirname + '/.env' });

const app = require('./app');
const sequelize = require('./config/database');
const { seedDatabase } = require('./config/seed');

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    // Test DB connection
    await sequelize.authenticate();
    console.log('✅ MySQL connected successfully');

    // Sync all models (auto-migrate)
    // Import models to register them before sync
    require('./models');
    await sequelize.sync({ alter: process.env.NODE_ENV === 'development' });
    console.log('✅ Database synchronized');

    // Seed default data on first run
    await seedDatabase();

    // Start server
    app.listen(PORT, () => {
      console.log(`🚀 KMLA Technologies server running on port ${PORT}`);
      console.log(`   Environment : ${process.env.NODE_ENV}`);
      console.log(`   API Base    : http://localhost:${PORT}/api`);
      console.log(`   Health      : http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    console.error('❌ Server failed to start:', error);
    process.exit(1);
  }
}

start();
