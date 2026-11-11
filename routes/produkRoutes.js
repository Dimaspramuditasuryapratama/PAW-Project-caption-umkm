const express = require('express');
const router = express.Router();

const produkController = require('../controllers/produkController');

// Parser khusus router produk untuk membaca data form.
router.use(express.urlencoded({ extended: true }));
router.use(express.json());

// CREATE: letakkan route statis sebelum route dinamis
router.get('/tambah', produkController.formTambahProduk);
router.post('/tambah', produkController.tambahProduk);

// UPDATE
router.get('/:id/edit', produkController.formEditProduk);
router.post('/:id/edit', produkController.updateProduk);

// DELETE
router.post('/:id/hapus', produkController.hapusProduk);

// READ
router.get('/', produkController.getProduk);
router.get('/:id', produkController.detailProduk);

module.exports = router;
