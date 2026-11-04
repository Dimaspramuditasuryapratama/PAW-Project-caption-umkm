
const captionModel = require('../models/captionModel');

const buatCaption = (req, res) => {
    const { namaProduk, keunggulan, gayaBahasa } = req.body;

    if (!namaProduk || !keunggulan || !gayaBahasa) {
        return res.status(400).send('Semua informasi produk harus diisi.');
    }

    const hasil = captionModel.buatCaption({
        namaProduk,
        keunggulan,
        gayaBahasa
    });

    res.redirect(`/caption/hasil/${hasil.id}`);
};

const hasilCaption = (req, res) => {
    const hasil = captionModel.getCaptionById(req.params.id);

    if (!hasil) {
        return res.status(404).send('Hasil caption tidak ditemukan.');
    }

    res.render('hasil-caption', {
        caption: hasil
    });
};

const riwayatCaption = (req, res) => {
    const riwayat = captionModel.getAllCaption();

    res.render('riwayat', {
        riwayat: riwayat
    });
};

module.exports = {
    buatCaption,
    hasilCaption,
    riwayatCaption
};
