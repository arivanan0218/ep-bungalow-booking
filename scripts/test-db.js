require('dotenv').config();
const { Client } = require('pg');

const url = process.env.DATABASE_URL;

if (!url) {
    console.error('DATABASE_URL is not defined in .env');
    process.exit(1);
}

console.log('Testing connection to:', url.replace(/:([^:@]+)@/, ':****@'));

const client = new Client({
    connectionString: url,
    connectionTimeoutMillis: 10000,
});

client.connect()
    .then(() => {
        console.log('Successfully connected!');
        return client.query('SELECT NOW()');
    })
    .then(res => {
        console.log('Query result:', res.rows[0]);
        process.exit(0);
    })
    .catch(err => {
        console.error('Connection error:', err.message);
        console.error('Stack:', err.stack);
        console.log('\nTip: If you are seeing "Can\'t reach database server", it might be a DNS or IPv6 issue.');
        console.log('Try using the IPv4 address directly if Supabase provided one.');
        process.exit(1);
    });
