
const createQuotaMiddleware = (subscriptionModel) => {
    const checkQuota = async (req, res, next) => {
        try {
            const userId = req.session.userId;

            const quotaInfo = await subscriptionModel.getQuotaInfo(userId);

            if (!quotaInfo) {
                return res.redirect(
                    '/caption/notifikasi?status=subscription'
                );
            }

            req.quotaInfo = quotaInfo;

            if (quotaInfo.tersisa <= 0) {
                return res.redirect(
                    '/caption/notifikasi?status=habis'
                );
            }

            next();

        } catch (error) {
            console.error('Gagal memeriksa kuota:', error);

            return res.status(500).send(
                'Terjadi kesalahan saat memeriksa kuota.'
            );
        }
    };

    return { checkQuota };
};

module.exports = createQuotaMiddleware;
