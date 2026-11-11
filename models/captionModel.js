
const pool = require('../config/db');

const buatCaption = async (data) => {
    const { namaProduk, keunggulan, gayaBahasa } = data;

    let caption = '';

    if (gayaBahasa === 'menarik') {
        caption = `🔥 ${namaProduk} hadir untuk menemani waktu santaimu!

${keunggulan}.

Rasanya yang lezat bikin kamu ingin ngemil lagi dan lagi. Yuk, pesan sekarang dan nikmati kelezatannya! 🛒`;
    } else if (gayaBahasa === 'formal') {
        caption = `Nikmati ${namaProduk}, camilan berkualitas dengan cita rasa istimewa.

${keunggulan}.

Kami menghadirkan produk dengan kualitas terbaik untuk menemani waktu Anda. Segera dapatkan dan rasakan kelezatannya.`;
    } else if (gayaBahasa === 'santai') {
        caption = `Lagi pengin ngemil? Cobain ${namaProduk} yuk! 😍

${keunggulan}.

Cocok banget buat nemenin waktu santai. Sekali coba, dijamin pengin lagi! Yuk, jangan sampai kehabisan!`;
    } else {
        throw new Error('Gaya bahasa tidak valid.');
    }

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
        data.produkId || null,
        namaProduk,
        keunggulan,
        gayaBahasa,
        caption
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
};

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
    return result.rows[0];
};

module.exports = {
    buatCaption,
    getAllCaption,
    getCaptionById
};
