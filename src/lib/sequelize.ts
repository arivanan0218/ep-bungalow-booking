import { Sequelize } from "sequelize";

const isTest = process.env.NODE_ENV === 'test';
const dbName = process.env.DB_NAME || 'ep_bunglow_management';
const activeDbName = isTest ? (process.env.TEST_DB_NAME || `${dbName}_test`) : dbName;

const user = process.env.WRITE_DB_USERNAME || 'root';
const password = process.env.WRITE_DB_PASSWORD || 'root@123';
const host = process.env.WRITE_DB_HOST || '127.0.0.1';
const port = process.env.DB_PORT || '3306';

const DATABASE_URL = process.env.DATABASE_URL || `mysql://${user}:${password}@${host}:${port}/${activeDbName}`;

if (isTest) {
    console.log(`[Sequelize] Connecting to ${activeDbName} on ${host}:${port} as ${user}`);
}

const sequelize = new Sequelize(DATABASE_URL, {
    dialect: "mysql",
    dialectModule: require('mysql2'),
    logging: process.env.NODE_ENV === "development" ? console.log : false,
    pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000,
    },
});

export default sequelize;
