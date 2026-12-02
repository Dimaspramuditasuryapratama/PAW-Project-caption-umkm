
const subscriptionModel = require('../models/subscriptionModel');

const beranda = async (req, res) => {
    try {
        const user = req.session.userId
            ? {
                id: req.session.userId,
                nama: req.session.nama
            }
            : null;

        let quotaInfo = null;

        // Mengambil informasi kuota jika pengguna sudah login
        if (user) {
            quotaInfo = await subscriptionModel.getQuotaInfo(user.id);
        }

        res.render('beranda', {
            user,
            quotaInfo
        });

    } catch (error) {
        console.error('Gagal mengambil informasi kuota:', error);

        res.status(500).send(
            'Terjadi kesalahan saat mengambil informasi Beranda.'
        );
    }
};

const formCaption = (req, res) => {
    res.render('form-caption');
};

const notifikasi = (req, res) => {
    const status = req.query.status;

    res.render('notifikasi', {
        status
    });
};

// Halaman Subscription

const subscription = async (req, res) => {
    try {
        let user = null;
        let quotaInfo = null;

        if (req.session.userId) {
            user = {
                id: req.session.userId,
                nama: req.session.nama
            };

            quotaInfo = await subscriptionModel.getQuotaInfo(user.id);
        }

        res.render('subscription', {
            user,
            quotaInfo
        });

    } catch (error) {
        console.error('Gagal mengambil informasi subscription:', error);

        res.status(500).send(
            'Terjadi kesalahan saat mengambil informasi subscription.'
        );
    }
};


module.exports = {
    beranda,
    formCaption,
    notifikasi,
    subscription
};
