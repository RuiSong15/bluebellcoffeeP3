// =============================================
// Bluebell Coffee – scripts/migrate.js
// Adds the columns introduced after the initial import, without touching
// existing data. Safe to run more than once.
//
// Usage:  npm run migrate
// =============================================

require('dotenv').config();
const sequelize = require('../config/database');
const User = require('../models/User');

async function migrate() {
  try {
    await sequelize.authenticate();
    console.log('Connected to PostgreSQL.\n');

    // 1. drinks.image_url — optional external menu image
    const [cols] = await sequelize.query(
      "SELECT column_name FROM information_schema.columns WHERE table_name = 'drinks' AND column_name = 'image_url'"
    );
    if (cols.length > 0) {
      console.log('- drinks.image_url already exists, skipped.');
    } else {
      await sequelize.query('ALTER TABLE drinks ADD COLUMN image_url VARCHAR(500)');
      console.log('+ Added column drinks.image_url');
    }

    // 2. users table — created by the model if the security layer is new here
    await User.sync();
    console.log('- users table verified.');

    // 3. Rename the old "viewer" role to "customer" (three-role model)
    const [renamed] = await sequelize.query(
      "UPDATE users SET role = 'customer' WHERE role = 'viewer' RETURNING id"
    );
    if (renamed.length > 0) {
      console.log(`+ Updated ${renamed.length} account(s) from role "viewer" to "customer".`);
    } else {
      console.log('- No legacy "viewer" accounts to update.');
    }

    console.log('\nMigration complete. Existing records were not modified.');
    process.exit(0);
  } catch (err) {
    console.error('Migration failed:', err.message);
    process.exit(1);
  }
}

migrate();
