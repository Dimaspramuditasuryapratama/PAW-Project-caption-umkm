
import {
    describe,
    it,
    expect,
    vi,
    beforeEach
} from 'vitest';

const createSubscriptionController = require(
    '../../../controllers/subscriptionController.factory'
);

describe('Unit Testing Subscription Controller', () => {
    let subscriptionModel;
    let controller;
    let req;
    let res;

    beforeEach(() => {
        subscriptionModel = {
            getActiveSubscription: vi.fn(),
            activatePremium: vi.fn()
        };

        controller = createSubscriptionController(subscriptionModel);

        req = {
            session: {
                userId: 1,
                nama: 'Kevin',
                save: vi.fn((callback) => callback(null))
            }
        };

        res = {
            render: vi.fn(),
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis(),
            redirect: vi.fn()
        };
    });

    it('menampilkan halaman upgrade untuk pengguna Free', async () => {
        subscriptionModel.getActiveSubscription.mockResolvedValue({
            namaPaket: 'Free'
        });

        await controller.showUpgrade(req, res);

        expect(res.render).toHaveBeenCalledWith('upgrade', {
            nama: 'Kevin',
            harga: 30000
        });
    });

    it('mengalihkan pengguna Premium dari halaman upgrade', async () => {
        subscriptionModel.getActiveSubscription.mockResolvedValue({
            namaPaket: 'Premium'
        });

        await controller.showUpgrade(req, res);

        expect(res.redirect).toHaveBeenCalledWith('/subscription');
    });

    it('menangani kesalahan saat membuka halaman upgrade', async () => {
        subscriptionModel.getActiveSubscription.mockRejectedValue(
            new Error('Database error')
        );

        await controller.showUpgrade(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
    });

    it('memulai pembayaran simulasi untuk pengguna Free', async () => {
        subscriptionModel.getActiveSubscription.mockResolvedValue({
            namaPaket: 'Free'
        });

        await controller.prosesPembayaran(req, res);

        expect(req.session.pendingPremiumPayment.userId).toBe(1);
        expect(req.session.pendingPremiumPayment.harga).toBe(30000);

        expect(res.render).toHaveBeenCalledWith('pembayaran', {
            nama: 'Kevin',
            harga: 30000
        });
    });

    it('menolak pembayaran jika pengguna sudah Premium', async () => {
        subscriptionModel.getActiveSubscription.mockResolvedValue({
            namaPaket: 'Premium'
        });

        await controller.prosesPembayaran(req, res);

        expect(res.redirect).toHaveBeenCalledWith('/subscription');
        expect(res.render).not.toHaveBeenCalled();
    });

    it('menangani kegagalan penyimpanan session pembayaran', async () => {
        subscriptionModel.getActiveSubscription.mockResolvedValue({
            namaPaket: 'Free'
        });

        req.session.save.mockImplementation((callback) => {
            callback(new Error('Session error'));
        });

        await controller.prosesPembayaran(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.send).toHaveBeenCalledWith(
            'Gagal memulai simulasi pembayaran.'
        );
    });

    it('menolak konfirmasi tanpa session pembayaran', async () => {
        await controller.konfirmasiPembayaran(req, res);

        expect(res.redirect).toHaveBeenCalledWith(
            '/subscription/upgrade'
        );

        expect(subscriptionModel.activatePremium).not.toHaveBeenCalled();
    });

    it('menolak konfirmasi dengan session pengguna berbeda', async () => {
        req.session.pendingPremiumPayment = {
            userId: 99,
            harga: 30000,
            createdAt: Date.now()
        };

        await controller.konfirmasiPembayaran(req, res);

        expect(res.redirect).toHaveBeenCalledWith(
            '/subscription/upgrade'
        );

        expect(subscriptionModel.activatePremium).not.toHaveBeenCalled();
    });

    it('menolak konfirmasi jika harga pembayaran tidak sesuai', async () => {
        req.session.pendingPremiumPayment = {
            userId: 1,
            harga: 10000,
            createdAt: Date.now()
        };

        await controller.konfirmasiPembayaran(req, res);

        expect(res.redirect).toHaveBeenCalledWith(
            '/subscription/upgrade'
        );

        expect(subscriptionModel.activatePremium).not.toHaveBeenCalled();
    });

    it('menolak konfirmasi jika pembayaran sudah kedaluwarsa', async () => {
        req.session.pendingPremiumPayment = {
            userId: 1,
            harga: 30000,
            createdAt: Date.now() - (11 * 60 * 1000)
        };

        await controller.konfirmasiPembayaran(req, res);

        expect(res.redirect).toHaveBeenCalledWith(
            '/subscription/upgrade'
        );

        expect(subscriptionModel.activatePremium).not.toHaveBeenCalled();
    });

    it('berhasil mengaktifkan Premium setelah pembayaran simulasi', async () => {
        req.session.pendingPremiumPayment = {
            userId: 1,
            harga: 30000,
            createdAt: Date.now()
        };

        subscriptionModel.activatePremium.mockResolvedValue({
            success: true,
            subscription: {
                tanggal_berakhir: '2027-01-02'
            }
        });

        await controller.konfirmasiPembayaran(req, res);

        expect(subscriptionModel.activatePremium).toHaveBeenCalledWith(1);

        expect(res.render).toHaveBeenCalledWith('premium-berhasil', {
            nama: 'Kevin',
            tanggalBerakhir: '2027-01-02'
        });

        expect(req.session.pendingPremiumPayment).toBeUndefined();
    });

    it('mengalihkan pengguna jika sudah Premium saat konfirmasi', async () => {
        req.session.pendingPremiumPayment = {
            userId: 1,
            harga: 30000,
            createdAt: Date.now()
        };

        subscriptionModel.activatePremium.mockResolvedValue({
            alreadyPremium: true
        });

        await controller.konfirmasiPembayaran(req, res);

        expect(res.redirect).toHaveBeenCalledWith('/subscription');
    });

    it('menangani kegagalan aktivasi Premium', async () => {
        req.session.pendingPremiumPayment = {
            userId: 1,
            harga: 30000,
            createdAt: Date.now()
        };

        subscriptionModel.activatePremium.mockRejectedValue(
            new Error('Activation error')
        );

        await controller.konfirmasiPembayaran(req, res);

        expect(res.status).toHaveBeenCalledWith(500);

        expect(res.send).toHaveBeenCalledWith(
            'Terjadi kesalahan saat mengaktifkan paket Premium.'
        );
    });
});
