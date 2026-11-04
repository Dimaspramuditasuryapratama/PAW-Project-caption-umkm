
const express = require('express');
const router = express.Router();

const statusController = require('../controllers/statusController');
const produkController = require('../controllers/produkController');

// API status aplikasi
router.get('/status', statusController.getStatus);

// API seluruh produk
router.get('/produk', produkController.getProduk);

// API detail produk berdasarkan ID
router.get('/produk/:id', produkController.getProdukById);

module.exports = router;
