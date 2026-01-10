require('dotenv').config();

module.exports = {
    development: {
        username: process.env.WRITE_DB_USERNAME || 'root',
        password: process.env.WRITE_DB_PASSWORD || 'root@123',
        database: process.env.DB_NAME || 'ep_bunglow_management',
        host: process.env.WRITE_DB_HOST || '127.0.0.1',
        port: process.env.DB_PORT || 3306,
        dialect: 'mysql',
    },
    test: {
        username: process.env.WRITE_DB_USERNAME || 'root',
        password: process.env.WRITE_DB_PASSWORD || 'root@123',
        database: process.env.TEST_DB_NAME || 'ep_bunglow_management_test',
        host: process.env.WRITE_DB_HOST || '127.0.0.1',
        port: process.env.DB_PORT || 3306,
        dialect: 'mysql',
    },
    production: {
        username: process.env.WRITE_DB_USERNAME,
        password: process.env.WRITE_DB_PASSWORD,
        database: process.env.DB_NAME,
        host: process.env.WRITE_DB_HOST,
        port: process.env.DB_PORT,
        dialect: 'mysql',
    }
};
