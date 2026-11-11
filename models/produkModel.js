
const pool = require('../config/db');

const gambarVarian = {
    'Original': '/images/original.png',
    'Balado': '/images/balado.png',
    'Jagung Bakar': '/images/jagung-bakar.png',
    'Super Pedas': '/images/super-pedas.png'
};

const getGambarVarian = (varian) => {
    return gambarVarian[varian] || '/images/produk-placeholder.svg';
};

// READ: Mengambil seluruh produk
const getAllProduk = async () => {
    const result = await pool.query(
        'SELECT * FROM produk ORDER BY id ASC'
    );

    return result.rows.map(item => ({
        ...item,
        gambar: getGambarVarian(item.varian)
    }));
};

// READ: Mengambil produk berdasarkan ID
const getProdukById = async (id) => {
    const result = await pool.query(
        'SELECT * FROM produk WHERE id = $1',
        [id]
    );

    if (result.rows.length === 0) return null;

    const item = result.rows[0];

    return {
        ...item,
        gambar: getGambarVarian(item.varian)
    };
};

// CREATE: Menambahkan produk
const tambahProduk = async (data) => {
    const gambar = getGambarVarian(data.varian);

    const result = await pool.query(
        `INSERT INTO produk
        (nama, varian, deskripsi, harga, berat, stok, gambar)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *`,
        [
            data.nama,
            data.varian,
            data.deskripsi,
            data.harga,
            data.berat,
            data.stok,
            gambar
        ]
    );

    return result.rows[0];
};

// UPDATE: Mengubah produk
const updateProduk = async (id, data) => {
    const gambar = getGambarVarian(data.varian);

    const result = await pool.query(
        `UPDATE produk
        SET nama = $1,
            varian = $2,
            deskripsi = $3,
            harga = $4,
            berat = $5,
            stok = $6,
            gambar = $7
        WHERE id = $8
        RETURNING *`,
        [
            data.nama,
            data.varian,
            data.deskripsi,
            data.harga,
            data.berat,
            data.stok,
            gambar,
            id
        ]
    );

    return result.rows[0] || null;
};

// DELETE: Menghapus produk
const hapusProduk = async (id) => {
    const result = await pool.query(
        'DELETE FROM produk WHERE id = $1 RETURNING *',
        [id]
    );

    return result.rows[0] || null;
};

module.exports = {
    getAllProduk,
    getProdukById,
    tambahProduk,
    updateProduk,
    hapusProduk
};
