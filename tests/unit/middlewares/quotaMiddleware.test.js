
import {
    describe,
    it,
    expect,
    vi,
    beforeEach
} from 'vitest';

const createQuotaMiddleware = require(
    '../../../middlewares/quotaMiddleware.factory'
);

describe('Unit Testing Quota Middleware', () => {
    let subscriptionModel;
    let checkQuota;
    let req;
    let res;
    let next;

    beforeEach(() => {
        subscriptionModel = {
            getQuotaInfo: vi.fn()
        };

        checkQuota = createQuotaMiddleware(
            subscriptionModel
        ).checkQuota;

        req = {
            session: {
                userId: 1
            }
        };

        res = {
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis(),
            redirect: vi.fn().mockReturnThis()
        };

        next = vi.fn();
    });

    it('mengizinkan pengguna jika kuota masih tersedia', async () => {
        subscriptionModel.getQuotaInfo.mockResolvedValue({
            namaPaket: 'Free',
            kuota: 10,
            digunakan: 5,
            tersisa: 5
        });

        await checkQuota(req, res, next);

        expect(req.quotaInfo.tersisa).toBe(5);
        expect(next).toHaveBeenCalledOnce();
        expect(res.redirect).not.toHaveBeenCalled();
    });

    it('menolak pengguna jika kuota habis', async () => {
        subscriptionModel.getQuotaInfo.mockResolvedValue({
            namaPaket: 'Free',
            kuota: 10,
            digunakan: 10,
            tersisa: 0
        });

        await checkQuota(req, res, next);

        expect(res.redirect).toHaveBeenCalledWith(
            '/caption/notifikasi?status=habis'
        );

        expect(next).not.toHaveBeenCalled();
    });

    it('mengalihkan pengguna jika langganan tidak ditemukan', async () => {
        subscriptionModel.getQuotaInfo.mockResolvedValue(null);

        await checkQuota(req, res, next);

        expect(res.redirect).toHaveBeenCalledWith(
            '/caption/notifikasi?status=subscription'
        );

        expect(next).not.toHaveBeenCalled();
    });

    it('menangani kesalahan saat pemeriksaan kuota', async () => {
        subscriptionModel.getQuotaInfo.mockRejectedValue(
            new Error('Database error')
        );

        await checkQuota(req, res, next);

        expect(res.status).toHaveBeenCalledWith(500);

        expect(res.send).toHaveBeenCalledWith(
            'Terjadi kesalahan saat memeriksa kuota.'
        );

        expect(next).not.toHaveBeenCalled();
    });
});
