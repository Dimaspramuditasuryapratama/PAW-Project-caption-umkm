
const createSubscriptionController = (subscriptionModel) => {
    const HARGA_PREMIUM = 30000;

    // Membuka halaman Upgrade
    const showUpgrade = async (req, res) => {
        try {
            const userId = req.session.userId;

            const subscription =
                await subscriptionModel.getActiveSubscription(userId);

            if (subscription && subscription.namaPaket === 'Premium') {
                return res.redirect('/subscription');
            }

            res.render('upgrade', {
                nama: req.session.nama,
                harga: HARGA_PREMIUM
            });

        } catch (error) {
            console.error('Gagal membuka halaman upgrade:', error);
            res.status(500).send(
                'Terjadi kesalahan saat membuka halaman upgrade.'
            );
        }
    };

    // Memulai pembayaran simulasi
    const prosesPembayaran = async (req, res) => {
        try {
            const userId = req.session.userId;

            const subscription =
                await subscriptionModel.getActiveSubscription(userId);

            if (subscription && subscription.namaPaket === 'Premium') {
                return res.redirect('/subscription');
            }

            req.session.pendingPremiumPayment = {
                userId,
                harga: HARGA_PREMIUM,
                createdAt: Date.now()
            };

            req.session.save((error) => {
                if (error) {
                    console.error(
                        'Gagal menyimpan session pembayaran:',
                        error
                    );

                    return res.status(500).send(
                        'Gagal memulai simulasi pembayaran.'
                    );
                }

                res.render('pembayaran', {
                    nama: req.session.nama,
                    harga: HARGA_PREMIUM
                });
            });

        } catch (error) {
            console.error('Gagal memproses pembayaran:', error);

            res.status(500).send(
                'Terjadi kesalahan saat memproses pembayaran.'
            );
        }
    };

    // Konfirmasi dan aktivasi Premium
    const konfirmasiPembayaran = async (req, res) => {
        try {
            const userId = req.session.userId;
            const payment = req.session.pendingPremiumPayment;

            if (
                !payment ||
                payment.userId !== userId ||
                payment.harga !== HARGA_PREMIUM ||
                Date.now() - payment.createdAt > 10 * 60 * 1000
            ) {
                delete req.session.pendingPremiumPayment;

                return req.session.save((error) => {
                    if (error) {
                        console.error(
                            'Gagal menghapus session pembayaran:',
                            error
                        );
                    }

                    return res.redirect('/subscription/upgrade');
                });
            }

            delete req.session.pendingPremiumPayment;

            req.session.save(async (error) => {
                if (error) {
                    console.error('Gagal memperbarui session:', error);

                    return res.status(500).send(
                        'Gagal memproses konfirmasi pembayaran.'
                    );
                }

                try {
                    const result =
                        await subscriptionModel.activatePremium(userId);

                    if (result.alreadyPremium) {
                        return res.redirect('/subscription');
                    }

                    res.render('premium-berhasil', {
                        nama: req.session.nama,
                        tanggalBerakhir:
                            result.subscription.tanggal_berakhir
                    });

                } catch (activationError) {
                    console.error(
                        'Gagal mengaktifkan Premium:',
                        activationError
                    );

                    res.status(500).send(
                        'Terjadi kesalahan saat mengaktifkan paket Premium.'
                    );
                }
            });

        } catch (error) {
            console.error('Gagal mengonfirmasi pembayaran:', error);

            res.status(500).send(
                'Terjadi kesalahan saat mengonfirmasi pembayaran.'
            );
        }
    };

    return {
        showUpgrade,
        prosesPembayaran,
        konfirmasiPembayaran
    };
};

module.exports = createSubscriptionController;
