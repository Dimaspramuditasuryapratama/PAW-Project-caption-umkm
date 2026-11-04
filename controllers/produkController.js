
const produkModel = require('../models/produkModel');

const getProduk = (req, res) => {
    const produk = produkModel.getAllProduk();

    res.status(200).json({
        status: 'success',
        message: 'Data produk berhasil diambil',
        total: produk.length,
        data: produk
    });
};

const getProdukById = (req, res) => {
    const produk = produkModel.getProdukById(req.params.id);

    if (!produk) {
        return res.status(404).json({
            status: 'error',
            message: 'Produk tidak ditemukan',
            data: null
        });
    }

    res.status(200).json({
        status: 'success',
        message: 'Detail produk berhasil diambil',
        data: produk
    });
};

module.exports = {
    getProduk,
    getProdukById
};
