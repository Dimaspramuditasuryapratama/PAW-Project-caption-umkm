
const express = require('express');
const router = express.Router();

const pageController = require('../controllers/pageController');

// Halaman utama
router.get('/', pageController.beranda);

// Halaman form caption
router.get('/caption/form', pageController.formCaption);

// Halaman notifikasi
router.get('/caption/notifikasi', pageController.notifikasi);

module.exports = router;
