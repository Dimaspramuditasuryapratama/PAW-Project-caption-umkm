
const pool = require('../config/db');

// CREATE: Menyimpan hasil caption dari Gemini
const buatCaption = async (data) => {
    const {
        produkId,
        namaProduk,
        keunggulan,
        gayaBahasa,
        hasilCaption
    } = data;

    const query = `
        INSERT INTO riwayat_caption
        (produk_id, nama_produk, keunggulan, gaya_bahasa, hasil_caption)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING
            id,
            produk_id AS "produkId",
            nama_produk AS "namaProduk",
            keunggulan,
            gaya_bahasa AS "gayaBahasa",
            hasil_caption AS "hasilCaption",
            TO_CHAR(tanggal, 'DD/MM/YYYY HH24:MI') AS tanggal
    `;

    const values = [
        produkId || null,
        namaProduk,
        keunggulan,
        gayaBahasa,
        hasilCaption
    ];

    const result = await pool.query(query, values);

    return result.rows[0];
};

// READ: Mengambil seluruh riwayat caption
const getAllCaption = async () => {
    const query = `
        SELECT
            id,
            produk_id AS "produkId",
            nama_produk AS "namaProduk",
            keunggulan,
            gaya_bahasa AS "gayaBahasa",
            hasil_caption AS "hasilCaption",
            TO_CHAR(tanggal, 'DD/MM/YYYY HH24:MI') AS tanggal
        FROM riwayat_caption
        ORDER BY tanggal DESC, id DESC
    `;

    const result = await pool.query(query);

    return result.rows;
};

// READ: Mengambil caption berdasarkan ID
const getCaptionById = async (id) => {
    const query = `
        SELECT
            id,
            produk_id AS "produkId",
            nama_produk AS "namaProduk",
            keunggulan,
            gaya_bahasa AS "gayaBahasa",
            hasil_caption AS "hasilCaption",
            TO_CHAR(tanggal, 'DD/MM/YYYY HH24:MI') AS tanggal
        FROM riwayat_caption
        WHERE id = $1
    `;

    const result = await pool.query(query, [id]);

    return result.rows[0] || null;
};

module.exports = {
    buatCaption,
    getAllCaption,
    getCaptionById
};
