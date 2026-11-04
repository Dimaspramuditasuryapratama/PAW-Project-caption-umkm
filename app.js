const express = require('express');
const path = require('path');

const logger = require('./middlewares/logger');

const pageRoutes = require('./routes/pageRoutes');
const apiRoutes = require('./routes/apiRoutes');
const captionRoutes = require('./routes/captionRoutes');

const app = express();
const port = 3000;

// Konfigurasi EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Menggunakan folder public
app.use(express.static(path.join(__dirname, 'public')));

// Middleware untuk membaca request
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Middleware logger
app.use(logger);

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

// Menjalankan server
app.listen(port, () => {
    console.log(`Server Caption UMKM berjalan di http://localhost:${port}`);
});