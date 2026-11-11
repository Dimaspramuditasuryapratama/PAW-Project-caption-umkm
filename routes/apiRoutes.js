
const express = require('express');
const router = express.Router();

const statusController = require('../controllers/statusController');
const apiProdukController = require('../controllers/apiProdukController');

// API Status
router.get('/status', statusController.getStatus);

// API Produk - CRUD
router.get('/produk', apiProdukController.getProduk);
router.get('/produk/:id', apiProdukController.getProdukById);
router.post('/produk', apiProdukController.tambahProduk);
router.put('/produk/:id', apiProdukController.updateProduk);
router.delete('/produk/:id', apiProdukController.hapusProduk);

module.exports = router;
