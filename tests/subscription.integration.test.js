
require('dotenv').config();

const pool = require('../config/db');

async function testSubscriptionIntegration() {
    const client = await pool.connect();

    try {
        console.log('================================');
        console.log('PENGUJIAN INTEGRASI SUBSCRIPTION');
        console.log('================================');

        await client.query('BEGIN');

        // 1. Memeriksa akun Dimas
        const userResult = await client.query(
            `SELECT id, nama, email
             FROM users
             WHERE email = $1`,
            ['dimas@gmail.com']
        );

        if (userResult.rows.length === 0) {
            throw new Error('Akun Dimas tidak ditemukan.');
        }

        const user = userResult.rows[0];

        console.log('1. Akun ditemukan:', user.nama);

        // 2. Memeriksa paket Premium aktif
        const subscriptionResult = await client.query(
            `SELECT
                sp.nama_paket,
                sp.kuota,
                sp.periode,
                us.tanggal_mulai,
                us.tanggal_berakhir,
                us.status
             FROM user_subscriptions us
             JOIN subscription_plans sp
                ON sp.id = us.plan_id
             WHERE us.user_id = $1
               AND us.status = 'active'
             ORDER BY us.id DESC
             LIMIT 1`,
            [user.id]
        );

        const subscription = subscriptionResult.rows[0];

        if (!subscription) {
            throw new Error('Langganan aktif tidak ditemukan.');
        }

        console.log('2. Paket aktif:', subscription.nama_paket);

        if (subscription.nama_paket !== 'Premium') {
            throw new Error('Akun Dimas bukan Premium.');
        }

        // 3. Menghitung penggunaan caption
        const usageResult = await client.query(
            `SELECT COUNT(*)::integer AS total
             FROM caption_usage
             WHERE user_id = $1
               AND tanggal_penggunaan >= $2
               AND tanggal_penggunaan < $3`,
            [
                user.id,
                subscription.tanggal_mulai,
                subscription.tanggal_berakhir
            ]
        );

        const digunakan = usageResult.rows[0].total;
        const tersisa = subscription.kuota - digunakan;

        console.log('3. Kuota:', subscription.kuota);
        console.log('   Digunakan:', digunakan);
        console.log('   Tersisa:', tersisa);

        if (tersisa < 0) {
            throw new Error('Penggunaan melebihi kuota.');
        }

        console.log('4. Integrasi PostgreSQL berhasil.');

        await client.query('ROLLBACK');
        console.log('5. ROLLBACK berhasil. Tidak ada perubahan data.');

    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Pengujian gagal:', error.message);
        process.exitCode = 1;

    } finally {
        client.release();
        await pool.end();
    }
}

testSubscriptionIntegration();
