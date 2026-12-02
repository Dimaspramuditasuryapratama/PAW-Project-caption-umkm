
const assert = require('node:assert/strict');

// Simulasi periode langganan Premium
function hitungPeriodePremium(tanggalMulai, waktuUji) {
    const mulai = new Date(tanggalMulai);

    // Buat batas periode satu bulan berikutnya
    const tahun = mulai.getFullYear();
    const bulan = mulai.getMonth();
    const tanggal = mulai.getDate();

    const batas = new Date(
        tahun,
        bulan + 1,
        Math.min(
            tanggal,
            new Date(tahun, bulan + 2, 0).getDate()
        ),
        mulai.getHours(),
        mulai.getMinutes(),
        mulai.getSeconds(),
        mulai.getMilliseconds()
    );

    return new Date(waktuUji) >= batas
        ? 'Periode baru'
        : 'Periode lama';
}

// Pengujian 1: Sebelum periode baru
assert.equal(
    hitungPeriodePremium(
        '2026-12-02T22:23:25',
        '2027-01-02T20:00:00'
    ),
    'Periode lama'
);

// Pengujian 2: Setelah periode baru dimulai
assert.equal(
    hitungPeriodePremium(
        '2026-12-02T22:23:25',
        '2027-01-03T10:00:00'
    ),
    'Periode baru'
);

// Pengujian 3: Aktivasi tanggal 31 Januari
assert.equal(
    hitungPeriodePremium(
        '2027-01-31T10:00:00',
        '2027-02-28T10:00:00'
    ),
    'Periode baru'
);

console.log('================================');
console.log('HASIL PENGUJIAN SUBSCRIPTION');
console.log('================================');
console.log('Pengujian 1: Berhasil');
console.log('Pengujian 2: Berhasil');
console.log('Pengujian 3: Berhasil');
console.log('Semua pengujian berhasil!');
