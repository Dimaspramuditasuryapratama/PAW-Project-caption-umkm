
const express = require('express');
const router = express.Router();

const captionController = require('../controllers/captionController');
const { requireLogin } = require('../middlewares/authMiddleware');
const { checkQuota } = require('../middlewares/quotaMiddleware');

// Membuat caption: wajib login dan memiliki kuota
router.post(
    '/buat',
    requireLogin,
    checkQuota,
    captionController.buatCaption
);

// Melihat hasil caption
router.get(
    '/hasil/:id',
    requireLogin,
    captionController.hasilCaption
);

// Melihat riwayat caption
router.get(
    '/riwayat',
    requireLogin,
    captionController.riwayatCaption
);

module.exports = router;
