
const express = require('express');
const router = express.Router();

const captionController = require('../controllers/captionController');

// Proses pembuatan caption
router.post('/buat', captionController.buatCaption);

// Menampilkan hasil caption
router.get('/hasil/:id', captionController.hasilCaption);

// Menampilkan riwayat caption
router.get('/riwayat', captionController.riwayatCaption);

module.exports = router;
