
const produkModel = require('../models/produkModel');

const daftarVarian = [
    'Original',
    'Balado',
    'Jagung Bakar',
    'Super Pedas'
];

// GET: Mengambil semua produk
const getProduk = async (req, res) => {
    try {
        const produk = await produkModel.getAllProduk();

        res.status(200).json({
            status: 'success',
            message: 'Data produk berhasil diambil',
            total: produk.length,
            data: produk
        });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            status: 'error',
            message: 'Gagal mengambil data produk'
        });
    }
};

// GET: Mengambil produk berdasarkan ID
const getProdukById = async (req, res) => {
    try {
        const produk = await produkModel.getProdukById(req.params.id);

        if (!produk) {
            return res.status(404).json({
                status: 'error',
                message: 'Produk tidak ditemukan'
            });
        }

        res.status(200).json({
            status: 'success',
            message: 'Detail produk berhasil diambil',
            data: produk
        });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            status: 'error',
            message: 'Gagal mengambil detail produk'
        });
    }
};

// POST: Menambahkan produk
const tambahProduk = async (req, res) => {
    try {
        const { nama, varian, deskripsi, harga, berat, stok } = req.body || {};

        if (
            !nama?.trim() ||
            !varian ||
            !deskripsi?.trim() ||
            harga === undefined ||
            harga === '' ||
            !berat?.trim() ||
            stok === undefined ||
            stok === ''
        ) {
            return res.status(400).json({
                status: 'error',
                message: 'Semua informasi produk harus diisi'
            });
        }

        if (!daftarVarian.includes(varian)) {
            return res.status(400).json({
                status: 'error',
                message: 'Varian produk tidak valid'
            });
        }

        const hargaAngka = Number(harga);
        const stokAngka = Number(stok);

        if (
            !Number.isFinite(hargaAngka) ||
            hargaAngka <= 0 ||
            !Number.isInteger(stokAngka) ||
            stokAngka < 0
        ) {
            return res.status(400).json({
                status: 'error',
                message: 'Harga atau stok tidak valid'
            });
        }

        const produk = await produkModel.tambahProduk({
            nama: nama.trim(),
            varian,
            deskripsi: deskripsi.trim(),
            harga: hargaAngka,
            berat: berat.trim(),
            stok: stokAngka
        });

        res.status(201).json({
            status: 'success',
            message: 'Produk berhasil ditambahkan',
            data: produk
        });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            status: 'error',
            message: 'Gagal menambahkan produk'
        });
    }
};

// PUT: Mengubah produk
const updateProduk = async (req, res) => {
    try {
        const { nama, varian, deskripsi, harga, berat, stok } = req.body || {};

        if (
            !nama?.trim() ||
            !varian ||
            !deskripsi?.trim() ||
            harga === undefined ||
            harga === '' ||
            !berat?.trim() ||
            stok === undefined ||
            stok === ''
        ) {
            return res.status(400).json({
                status: 'error',
                message: 'Semua informasi produk harus diisi'
            });
        }

        if (!daftarVarian.includes(varian)) {
            return res.status(400).json({
                status: 'error',
                message: 'Varian produk tidak valid'
            });
        }

        const hargaAngka = Number(harga);
        const stokAngka = Number(stok);

        if (
            !Number.isFinite(hargaAngka) ||
            hargaAngka <= 0 ||
            !Number.isInteger(stokAngka) ||
            stokAngka < 0
        ) {
            return res.status(400).json({
                status: 'error',
                message: 'Harga atau stok tidak valid'
            });
        }

        const produk = await produkModel.updateProduk(req.params.id, {
            nama: nama.trim(),
            varian,
            deskripsi: deskripsi.trim(),
            harga: hargaAngka,
            berat: berat.trim(),
            stok: stokAngka
        });

        if (!produk) {
            return res.status(404).json({
                status: 'error',
                message: 'Produk tidak ditemukan'
            });
        }

        res.status(200).json({
            status: 'success',
            message: 'Produk berhasil diperbarui',
            data: produk
        });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            status: 'error',
            message: 'Gagal memperbarui produk'
        });
    }
};

// DELETE: Menghapus produk
const hapusProduk = async (req, res) => {
    try {
        const produk = await produkModel.hapusProduk(req.params.id);

        if (!produk) {
            return res.status(404).json({
                status: 'error',
                message: 'Produk tidak ditemukan'
            });
        }

        res.status(200).json({
            status: 'success',
            message: 'Produk berhasil dihapus',
            data: produk
        });
    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            status: 'error',
            message: 'Gagal menghapus produk'
        });
    }
};

module.exports = {
    getProduk,
    getProdukById,
    tambahProduk,
    updateProduk,
    hapusProduk
};
