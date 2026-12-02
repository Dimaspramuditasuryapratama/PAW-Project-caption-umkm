
const pool = require('../config/db');


// Memeriksa langganan Premium yang sudah kedaluwarsa
const checkExpiredSubscription = async (userId) => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        await client.query(
            'SELECT id FROM users WHERE id = $1 FOR UPDATE',
            [userId]
        );

        // Cari Premium yang sudah berakhir
        const expired = await client.query(`
            SELECT us.id
            FROM user_subscriptions us
            JOIN subscription_plans sp
                ON us.plan_id = sp.id
            WHERE us.user_id = $1
              AND us.status = 'active'
              AND sp.nama_paket = 'Premium'
              AND us.tanggal_berakhir <= CURRENT_TIMESTAMP
        `, [userId]);

        if (expired.rows.length === 0) {
            await client.query('COMMIT');
            return;
        }

        // Nonaktifkan Premium yang kedaluwarsa
        await client.query(`
            UPDATE user_subscriptions
            SET status = 'inactive'
            WHERE user_id = $1
              AND status = 'active'
              AND plan_id = (
                  SELECT id
                  FROM subscription_plans
                  WHERE nama_paket = 'Premium'
              )
              AND tanggal_berakhir <= CURRENT_TIMESTAMP
        `, [userId]);

        // Periksa apakah Free sudah aktif
        const freeActive = await client.query(`
            SELECT id
            FROM user_subscriptions
            WHERE user_id = $1
              AND plan_id = (
                  SELECT id
                  FROM subscription_plans
                  WHERE nama_paket = 'Free'
              )
              AND status = 'active'
            LIMIT 1
        `, [userId]);

        // Aktifkan Free jika belum ada
        if (freeActive.rows.length === 0) {
            await client.query(`
                INSERT INTO user_subscriptions (
                    user_id,
                    plan_id,
                    tanggal_mulai,
                    tanggal_berakhir,
                    status
                )
                SELECT
                    $1,
                    id,
                    CURRENT_TIMESTAMP,
                    NULL,
                    'active'
                FROM subscription_plans
                WHERE nama_paket = 'Free'
            `, [userId]);
        }

        await client.query('COMMIT');

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;

    } finally {
        client.release();
    }
};

// Mengambil paket aktif pengguna
const getActiveSubscription = async (userId) => {
    const query = `
        SELECT
            us.id AS "subscriptionId",
            us.user_id AS "userId",
            us.plan_id AS "planId",
            us.tanggal_mulai AS "tanggalMulai",
            us.tanggal_berakhir AS "tanggalBerakhir",
            sp.nama_paket AS "namaPaket",
            sp.kuota,
            sp.periode
        FROM user_subscriptions us
        JOIN subscription_plans sp
            ON us.plan_id = sp.id
        WHERE us.user_id = $1
          AND us.status = 'active'
          AND (
              us.tanggal_berakhir IS NULL
              OR us.tanggal_berakhir > CURRENT_TIMESTAMP
          )
        ORDER BY us.tanggal_mulai DESC, us.id DESC
        LIMIT 1
    `;

    const result = await pool.query(query, [userId]);

    return result.rows[0] || null;
};

// Menghitung penggunaan caption sesuai periode paket
const getUsageCount = async (userId, subscription) => {
    let query;
    let values;

    // Kuota Free: reset setiap hari
    if (subscription.periode === 'daily') {
        query = `
            SELECT COUNT(*)::integer AS total
            FROM caption_usage
            WHERE user_id = $1
              AND tanggal_penggunaan >=
                  DATE_TRUNC('day', CURRENT_TIMESTAMP)
              AND tanggal_penggunaan <
                  DATE_TRUNC('day', CURRENT_TIMESTAMP)
                  + INTERVAL '1 day'
        `;

        values = [userId];
    }

    // Kuota Premium: reset setiap bulan berdasarkan tanggal aktivasi
    else {
        query = `
            WITH parameter AS (
                SELECT
                    $2::timestamptz AS tanggal_mulai,
                    $3::timestamptz AS tanggal_berakhir,
                    DATE_TRUNC('month', CURRENT_TIMESTAMP) AS bulan_ini,
                    EXTRACT(DAY FROM $2::timestamptz)::integer AS hari_mulai,
                    $2::timestamptz::time AS jam_mulai
            ),
            batas_periode AS (
                SELECT
                    tanggal_berakhir,

                    (
                        bulan_ini
                        + (
                            LEAST(
                                hari_mulai,
                                EXTRACT(
                                    DAY FROM (
                                        bulan_ini
                                        + INTERVAL '1 month'
                                        - INTERVAL '1 day'
                                    )
                                )::integer
                            ) - 1
                        ) * INTERVAL '1 day'
                        + jam_mulai
                    ) AS batas_bulan_ini,

                    (
                        bulan_ini - INTERVAL '1 month'
                        + (
                            LEAST(
                                hari_mulai,
                                EXTRACT(
                                    DAY FROM (
                                        bulan_ini - INTERVAL '1 day'
                                    )
                                )::integer
                            ) - 1
                        ) * INTERVAL '1 day'
                        + jam_mulai
                    ) AS batas_bulan_lalu,

                    (
                        bulan_ini + INTERVAL '1 month'
                        + (
                            LEAST(
                                hari_mulai,
                                EXTRACT(
                                    DAY FROM (
                                        bulan_ini
                                        + INTERVAL '2 months'
                                        - INTERVAL '1 day'
                                    )
                                )::integer
                            ) - 1
                        ) * INTERVAL '1 day'
                        + jam_mulai
                    ) AS batas_bulan_depan

                FROM parameter
            ),
            periode_aktif AS (
                SELECT
                    CASE
                        WHEN batas_bulan_ini <= CURRENT_TIMESTAMP
                        THEN batas_bulan_ini
                        ELSE batas_bulan_lalu
                    END AS periode_mulai,

                    CASE
                        WHEN batas_bulan_ini <= CURRENT_TIMESTAMP
                        THEN batas_bulan_depan
                        ELSE batas_bulan_ini
                    END AS periode_akhir,

                    tanggal_berakhir
                FROM batas_periode
            )
            SELECT COUNT(*)::integer AS total
            FROM caption_usage, periode_aktif
            WHERE user_id = $1
              AND tanggal_penggunaan >= periode_mulai
              AND tanggal_penggunaan < LEAST(
                  periode_akhir,
                  tanggal_berakhir
              )
        `;

        values = [
            userId,
            subscription.tanggalMulai,
            subscription.tanggalBerakhir
        ];
    }

    const result = await pool.query(query, values);

    return result.rows[0].total;
};

// Mengambil informasi kuota pengguna

const getQuotaInfo = async (userId) => {
    // Periksa apakah Premium sudah kedaluwarsa
    await checkExpiredSubscription(userId);

    const subscription = await getActiveSubscription(userId);

    if (!subscription) {
        return null;
    }

    const digunakan = await getUsageCount(
        userId,
        subscription
    );

    return {
        namaPaket: subscription.namaPaket,
        kuota: subscription.kuota,
        digunakan,
        tersisa: Math.max(
            subscription.kuota - digunakan,
            0
        ),
        periode: subscription.periode,
        tanggalMulai: subscription.tanggalMulai,
        tanggalBerakhir: subscription.tanggalBerakhir
    };
};


// Mencatat penggunaan caption
const recordUsage = async (userId) => {
    const query = `
        INSERT INTO caption_usage (
            user_id,
            tanggal_penggunaan
        )
        VALUES ($1, CURRENT_TIMESTAMP)
    `;

    await pool.query(query, [userId]);
};



const activatePremium = async (userId) => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // Mengunci data pengguna agar tidak terjadi aktivasi bersamaan
        await client.query(
            'SELECT id FROM users WHERE id = $1 FOR UPDATE',
            [userId]
        );

        // Periksa apakah pengguna sudah memiliki Premium aktif
        const existing = await client.query(`
            SELECT us.id
            FROM user_subscriptions us
            JOIN subscription_plans sp ON us.plan_id = sp.id
            WHERE us.user_id = $1
              AND us.status = 'active'
              AND us.tanggal_berakhir > CURRENT_TIMESTAMP
              AND sp.nama_paket = 'Premium'
            LIMIT 1
        `, [userId]);

        if (existing.rows.length > 0) {
            await client.query('ROLLBACK');
            return { alreadyPremium: true };
        }

        // Ambil ID paket Premium
        const planResult = await client.query(`
            SELECT id
            FROM subscription_plans
            WHERE nama_paket = 'Premium'
            LIMIT 1
        `);

        if (planResult.rows.length === 0) {
            throw new Error('Paket Premium tidak ditemukan.');
        }

        const premiumPlanId = planResult.rows[0].id;

        // Nonaktifkan langganan sebelumnya
        await client.query(`
            UPDATE user_subscriptions
            SET status = 'inactive'
            WHERE user_id = $1
              AND status = 'active'
        `, [userId]);

        // Aktifkan Premium selama satu bulan
        const result = await client.query(`
            INSERT INTO user_subscriptions (
                user_id,
                plan_id,
                tanggal_mulai,
                tanggal_berakhir,
                status
            )
            VALUES (
                $1,
                $2,
                CURRENT_TIMESTAMP,
                CURRENT_TIMESTAMP + INTERVAL '1 month',
                'active'
            )
            RETURNING
                id,
                tanggal_mulai,
                tanggal_berakhir
        `, [userId, premiumPlanId]);

        await client.query('COMMIT');

        return {
            success: true,
            subscription: result.rows[0]
        };

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;

    } finally {
        client.release();
    }
};

module.exports = {
    getActiveSubscription,
    getQuotaInfo,
    recordUsage,
    activatePremium,
    checkExpiredSubscription
};
