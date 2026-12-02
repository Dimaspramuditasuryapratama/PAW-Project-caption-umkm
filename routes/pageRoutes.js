
const express = require('express');
const router = express.Router();

const pageController = require('../controllers/pageController');
const subscriptionController = require('../controllers/subscriptionController');
const authController = require('../controllers/authController');

const {
    requireLogin,
    redirectIfLoggedIn
} = require('../middlewares/authMiddleware');

// Halaman utama
router.get('/', pageController.beranda);

// Halaman login dan registrasi
router.get(
    '/login',
    redirectIfLoggedIn,
    authController.showLogin
);

router.get(
    '/register',
    redirectIfLoggedIn,
    authController.showRegister
);

// Halaman form caption
router.get(
    '/caption/form',
    requireLogin,
    pageController.formCaption
);

// Halaman notifikasi
router.get(
    '/caption/notifikasi',
    requireLogin,
    pageController.notifikasi
);

// Halaman Subscription
router.get(
    '/subscription',
    pageController.subscription
);

// Halaman Upgrade Premium
router.get(
    '/subscription/upgrade',
    requireLogin,
    subscriptionController.showUpgrade
);

// Proses pembayaran simulasi
router.post(
    '/subscription/bayar',
    requireLogin,
    subscriptionController.prosesPembayaran
);

// Konfirmasi pembayaran dan aktivasi Premium
router.post(
    '/subscription/konfirmasi',
    requireLogin,
    subscriptionController.konfirmasiPembayaran
);

module.exports = router;
