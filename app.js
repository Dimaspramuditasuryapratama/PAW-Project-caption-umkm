
require('dotenv').config();

const express = require('express');
const path = require('path');
const session = require('express-session');

const logger = require('./middlewares/logger');

const pageRoutes = require('./routes/pageRoutes');
const apiRoutes = require('./routes/apiRoutes');
const captionRoutes = require('./routes/captionRoutes');
const authRoutes = require('./routes/authRoutes');

const app = express();

// Konfigurasi EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware untuk membaca request
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Middleware logger
app.use(logger);

// Konfigurasi session
app.use(session({
    secret: process.env.SESSION_SECRET || 'testing-secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000
    }
}));

// Routing autentikasi
app.use('/', authRoutes);

// Routing halaman
app.use('/', pageRoutes);

// Routing API
app.use('/api', apiRoutes);

// Routing caption
app.use('/caption', captionRoutes);

// Halaman tidak ditemukan
app.use((req, res) => {
    res.status(404).send('Halaman tidak ditemukan.');
});

// Menjalankan server hanya ketika app.js dijalankan langsung
if (require.main === module) {
    const port = process.env.PORT || 3000;
    const pool = require('./config/db');

    pool.query('SELECT NOW()')
        .then(() => console.log('Koneksi database berhasil diuji.'))
        .catch((error) => console.error('Koneksi database gagal:', error.message));

    app.listen(port, () => {
        console.log(`Server Caption Keripik Tempe berjalan di http://localhost:${port}`);
    });
}

module.exports = app;
