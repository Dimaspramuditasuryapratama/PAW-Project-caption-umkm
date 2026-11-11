
require('dotenv').config();

const { Pool } = require('pg');

const pool = new Pool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD
});

pool.on('connect', () => {
    console.log('Terhubung ke PostgreSQL.');
});

pool.on('error', (error) => {
    console.error('Kesalahan koneksi PostgreSQL:', error.message);
});


module.exports = pool;
