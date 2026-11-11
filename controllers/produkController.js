
const produkModel = require('../models/produkModel');

const daftarVarian = [
    'Original',
    'Balado',
    'Jagung Bakar',
    'Super Pedas'
];

// READ: Menampilkan seluruh produk
const getProduk = async (req, res) => {
    try {
        const produk = await produkModel.getAllProduk();

        res.render('produk/index', { produk });
    } catch (error) {
        console.error('Gagal mengambil produk:', error.message);
        res.status(500).send('Gagal mengambil data produk.');
    }
};

// READ: Menampilkan detail produk
const detailProduk = async (req, res) => {
    try {
        const produk = await produkModel.getProdukById(req.params.id);

        if (!produk) {
            return res.status(404).send('Produk tidak ditemukan.');
        }

        res.render('produk/detail', { produk });
    } catch (error) {
        console.error('Gagal mengambil detail produk:', error.message);
        res.status(500).send('Gagal mengambil detail produk.');
    }
};

// CREATE: Menampilkan form tambah produk
const formTambahProduk = (req, res) => {
    res.render('produk/tambah', { daftarVarian });
};

// CREATE: Menyimpan produk baru
const tambahProduk = async (req, res) => {
    try {
        const body = req.body || {};
        const { nama, varian, deskripsi, harga, berat, stok } = body;

        if (
            !nama?.trim() ||
            !varian ||
            !deskripsi?.trim() ||
            !harga ||
            !berat?.trim() ||
            stok === undefined ||
            stok === ''
        ) {
            return res.status(400).send('Semua informasi produk harus diisi.');
        }

        if (!daftarVarian.includes(varian)) {
            return res.status(400).send('Varian produk tidak valid.');
        }

        const hargaAngka = Number(harga);
        const stokAngka = Number(stok);

        if (
            !Number.isFinite(hargaAngka) ||
            hargaAngka <= 0 ||
            !Number.isInteger(stokAngka) ||
            stokAngka < 0
        ) {
            return res.status(400).send('Harga atau stok tidak valid.');
        }

        await produkModel.tambahProduk({
            nama: nama.trim(),
            varian,
            deskripsi: deskripsi.trim(),
            harga: hargaAngka,
            berat: berat.trim(),
            stok: stokAngka
        });

        res.redirect('/produk');
    } catch (error) {
        console.error('Gagal menambahkan produk:', error.message);
        res.status(500).send('Gagal menambahkan produk.');
    }
};

// UPDATE: Menampilkan form edit produk
const formEditProduk = async (req, res) => {
    try {
        const produk = await produkModel.getProdukById(req.params.id);

        if (!produk) {
            return res.status(404).send('Produk tidak ditemukan.');
        }

        res.render('produk/edit', { produk, daftarVarian });
    } catch (error) {
        console.error('Gagal membuka form edit:', error.message);
        res.status(500).send('Gagal membuka form edit produk.');
    }
};

// UPDATE: Menyimpan perubahan produk
const updateProduk = async (req, res) => {
    try {
        const body = req.body || {};
        const { nama, varian, deskripsi, harga, berat, stok } = body;

        if (
            !nama?.trim() ||
            !varian ||
            !deskripsi?.trim() ||
            !harga ||
            !berat?.trim() ||
            stok === undefined ||
            stok === ''
        ) {
            return res.status(400).send('Semua informasi produk harus diisi.');
        }

        if (!daftarVarian.includes(varian)) {
            return res.status(400).send('Varian produk tidak valid.');
        }

        const hargaAngka = Number(harga);
        const stokAngka = Number(stok);

        if (
            !Number.isFinite(hargaAngka) ||
            hargaAngka <= 0 ||
            !Number.isInteger(stokAngka) ||
            stokAngka < 0
        ) {
            return res.status(400).send('Harga atau stok tidak valid.');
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
            return res.status(404).send('Produk tidak ditemukan.');
        }

        res.redirect('/produk');
    } catch (error) {
        console.error('Gagal mengubah produk:', error.message);
        res.status(500).send('Gagal mengubah produk.');
    }
};

// DELETE: Menghapus produk
const hapusProduk = async (req, res) => {
    try {
        const produk = await produkModel.hapusProduk(req.params.id);

        if (!produk) {
            return res.status(404).send('Produk tidak ditemukan.');
        }

        res.redirect('/produk');
    } catch (error) {
        console.error('Gagal menghapus produk:', error.message);
        res.status(500).send('Gagal menghapus produk.');
    }
};

module.exports = {
    getProduk,
    detailProduk,
    formTambahProduk,
    tambahProduk,
    formEditProduk,
    updateProduk,
    hapusProduk
};
