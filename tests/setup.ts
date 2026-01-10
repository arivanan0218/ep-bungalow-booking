const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const { sequelize } = require('../src/models');
const { execSync } = require('child_process');

beforeAll(async () => {
  // NODE_ENV is already set to 'test' by the package.json test script

  try {
    // Create test database if it doesn't exist
    execSync('npx sequelize-cli db:create --env test', { stdio: 'inherit' });
    // Run migrations on test database
    execSync('npx sequelize-cli db:migrate --env test', { stdio: 'inherit' });
  } catch (error) {
    console.warn('Test database might already exist or migration failed. Continuing...');
  }

  await sequelize.authenticate();
});

afterAll(async () => {
  await sequelize.close();
});

// Optional: Clear tables between tests
/*
beforeEach(async () => {
  const models = Object.values(sequelize.models);
  for (const model of models) {
    await model.destroy({ where: {}, truncate: true, cascade: true });
  }
});
*/
