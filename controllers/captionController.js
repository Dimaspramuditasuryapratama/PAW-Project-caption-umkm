
const captionModel = require('../models/captionModel');
const geminiService = require('../services/gemini.service');

const buatCaption = async (req, res) => {
    try {
        const { namaProduk, keunggulan } = req.body || {};

        const gayaBahasa = String(req.body?.gayaBahasa || '')
            .trim()
            .toLowerCase();

        const userId = req.session.userId;

        console.log('Gaya bahasa diterima:', gayaBahasa);
        console.log('Caption dibuat oleh user ID:', userId);

        // Validasi input
        if (
            typeof namaProduk !== 'string' ||
            typeof keunggulan !== 'string' ||
            !namaProduk.trim() ||
            !keunggulan.trim() ||
            !gayaBahasa
        ) {
            return res.status(400).send(
                'Semua informasi produk harus diisi.'
            );
        }

        if (namaProduk.length > 150 || keunggulan.length > 1000) {
            return res.status(400).send(
                'Nama produk maksimal 150 karakter dan keunggulan maksimal 1000 karakter.'
            );
        }

        const gayaValid = ['menarik', 'formal', 'santai'];

        if (!gayaValid.includes(gayaBahasa)) {
            return res.status(400).send(
                'Gaya bahasa tidak valid.'
            );
        }

        // Meminta Gemini membuat caption
        console.log('Meminta Gemini membuat caption...');

        const hasilCaption = await geminiService.generateCaption({
            namaProduk: namaProduk.trim(),
            keunggulan: keunggulan.trim(),
            gayaBahasa
        });

        // Menyimpan caption beserta ID pengguna
        const hasil = await captionModel.buatCaption({
            userId,
            namaProduk: namaProduk.trim(),
            keunggulan: keunggulan.trim(),
            gayaBahasa,
            hasilCaption
        });

        // Mencatat penggunaan kuota setelah caption berhasil disimpan
        const subscriptionModel = require('../models/subscriptionModel');

        await subscriptionModel.recordUsage(userId);

        console.log('Caption berhasil dibuat dan disimpan.');

        return res.redirect(`/caption/hasil/${hasil.id}`);

    } catch (error) {
        console.error('Gagal membuat caption:', error.message);

        return res.status(500).send(
            'Gagal membuat caption menggunakan AI. Silakan coba kembali.'
        );
    }
};

// Menampilkan hasil caption milik pengguna
const hasilCaption = async (req, res) => {
    try {
        const hasil = await captionModel.getCaptionById(
            req.params.id,
            req.session.userId
        );

        if (!hasil) {
            return res.status(404).send(
                'Hasil caption tidak ditemukan.'
            );
        }

        res.render('hasil-caption', { caption: hasil });

    } catch (error) {
        console.error('Gagal mengambil hasil caption:', error);

        res.status(500).send(
            'Terjadi kesalahan saat mengambil hasil caption.'
        );
    }
};

// Menampilkan riwayat caption milik pengguna
const riwayatCaption = async (req, res) => {
    try {
        const riwayat = await captionModel.getAllCaption(
            req.session.userId
        );

        res.render('riwayat', { riwayat });

    } catch (error) {
        console.error('Gagal mengambil riwayat caption:', error);

        res.status(500).send(
            'Terjadi kesalahan saat mengambil riwayat caption.'
        );
    }
};

module.exports = {
    buatCaption,
    hasilCaption,
    riwayatCaption
};
