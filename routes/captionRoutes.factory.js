
const express = require('express');

const createCaptionRoutes = ({
    captionController,
    requireLogin,
    checkQuota
}) => {
    const router = express.Router();

    router.post(
        '/buat',
        requireLogin,
        checkQuota,
        captionController.buatCaption
    );

    router.get(
        '/hasil/:id',
        requireLogin,
        captionController.hasilCaption
    );

    router.get(
        '/riwayat',
        requireLogin,
        captionController.riwayatCaption
    );

    return router;
};

module.exports = createCaptionRoutes;
