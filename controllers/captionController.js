
const captionModel = require('../models/captionModel');

const buatCaption = async (req, res) => {
    try {
        const { namaProduk, keunggulan } = req.body || {};

        // Normalisasi nilai gaya bahasa
        const gayaBahasa = String(req.body?.gayaBahasa || '')
            .trim()
            .toLowerCase();

        console.log('Gaya bahasa diterima:', JSON.stringify(gayaBahasa));

        if (!namaProduk || !keunggulan || !gayaBahasa) {
            return res.status(400).send('Semua informasi produk harus diisi.');
        }

        const gayaValid = ['menarik', 'formal', 'santai'];

        if (!gayaValid.includes(gayaBahasa)) {
            return res.status(400).send(
                `Gaya bahasa tidak valid: ${gayaBahasa}`
            );
        }

        const hasil = await captionModel.buatCaption({
            namaProduk: namaProduk.trim(),
            keunggulan: keunggulan.trim(),
            gayaBahasa
        });

        res.redirect(`/caption/hasil/${hasil.id}`);

    } catch (error) {
        console.error('Gagal membuat caption:', error);
        res.status(500).send('Terjadi kesalahan saat membuat caption.');
    }
};

const hasilCaption = async (req, res) => {
    try {
        const hasil = await captionModel.getCaptionById(req.params.id);

        if (!hasil) {
            return res.status(404).send('Hasil caption tidak ditemukan.');
        }

        res.render('hasil-caption', { caption: hasil });

    } catch (error) {
        console.error('Gagal mengambil hasil caption:', error);
        res.status(500).send('Terjadi kesalahan saat mengambil hasil caption.');
    }
};

const riwayatCaption = async (req, res) => {
    try {
        const riwayat = await captionModel.getAllCaption();

        res.render('riwayat', { riwayat });

    } catch (error) {
        console.error('Gagal mengambil riwayat caption:', error);
        res.status(500).send('Terjadi kesalahan saat mengambil riwayat caption.');
    }
};

module.exports = {
    buatCaption,
    hasilCaption,
    riwayatCaption
};
