
const pool = require('../config/db');

// CREATE: Menyimpan hasil caption dari Gemini
const buatCaption = async (data) => {
    const {
        userId,
        produkId,
        namaProduk,
        keunggulan,
        gayaBahasa,
        hasilCaption
    } = data;

    const query = `
        INSERT INTO riwayat_caption
        (
            user_id,
            produk_id,
            nama_produk,
            keunggulan,
            gaya_bahasa,
            hasil_caption
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING
            id,
            user_id AS "userId",
            produk_id AS "produkId",
            nama_produk AS "namaProduk",
            keunggulan,
            gaya_bahasa AS "gayaBahasa",
            hasil_caption AS "hasilCaption",
            TO_CHAR(tanggal, 'DD/MM/YYYY HH24:MI') AS tanggal
    `;

    const values = [
        userId,
        produkId || null,
        namaProduk,
        keunggulan,
        gayaBahasa,
        hasilCaption
    ];

    const result = await pool.query(query, values);

    return result.rows[0];
};

// READ: Mengambil riwayat berdasarkan pengguna
const getAllCaption = async (userId) => {
    const query = `
        SELECT
            id,
            user_id AS "userId",
            produk_id AS "produkId",
            nama_produk AS "namaProduk",
            keunggulan,
            gaya_bahasa AS "gayaBahasa",
            hasil_caption AS "hasilCaption",
            TO_CHAR(tanggal, 'DD/MM/YYYY HH24:MI') AS tanggal
        FROM riwayat_caption
        WHERE user_id = $1
        ORDER BY tanggal DESC, id DESC
    `;

    const result = await pool.query(query, [userId]);

    return result.rows;
};

// READ: Mengambil caption berdasarkan ID dan pengguna
const getCaptionById = async (id, userId) => {
    const query = `
        SELECT
            id,
            user_id AS "userId",
            produk_id AS "produkId",
            nama_produk AS "namaProduk",
            keunggulan,
            gaya_bahasa AS "gayaBahasa",
            hasil_caption AS "hasilCaption",
            TO_CHAR(tanggal, 'DD/MM/YYYY HH24:MI') AS tanggal
        FROM riwayat_caption
        WHERE id = $1 AND user_id = $2
    `;

    const result = await pool.query(query, [id, userId]);

    return result.rows[0] || null;
};

module.exports = {
    buatCaption,
    getAllCaption,
    getCaptionById
};
