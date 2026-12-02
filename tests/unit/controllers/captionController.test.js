
import {
    describe,
    it,
    expect,
    vi,
    beforeEach
} from 'vitest';

const createCaptionController = require(
    '../../../controllers/captionController.factory'
);

describe('Unit Testing Caption Controller', () => {
    let captionModel;
    let geminiService;
    let subscriptionModel;
    let controller;
    let req;
    let res;

    beforeEach(() => {
        captionModel = {
            buatCaption: vi.fn(),
            getCaptionById: vi.fn(),
            getAllCaption: vi.fn()
        };

        geminiService = {
            generateCaption: vi.fn()
        };

        subscriptionModel = {
            recordUsage: vi.fn()
        };

        controller = createCaptionController({
            captionModel,
            geminiService,
            subscriptionModel
        });

        req = {
            body: {},
            params: {},
            session: {
                userId: 1
            }
        };

        res = {
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis(),
            redirect: vi.fn().mockReturnThis(),
            render: vi.fn().mockReturnThis()
        };
    });

    it('berhasil membuat dan menyimpan caption', async () => {
        req.body = {
            namaProduk: 'Keripik Tempe Original',
            keunggulan: 'Renyah dan gurih',
            gayaBahasa: 'Menarik'
        };

        geminiService.generateCaption.mockResolvedValue(
            'Keripik Tempe Original, renyah dan gurih!'
        );

        captionModel.buatCaption.mockResolvedValue({
            id: 10
        });

        subscriptionModel.recordUsage.mockResolvedValue({});

        await controller.buatCaption(req, res);

        expect(geminiService.generateCaption).toHaveBeenCalledWith({
            namaProduk: 'Keripik Tempe Original',
            keunggulan: 'Renyah dan gurih',
            gayaBahasa: 'menarik'
        });

        expect(captionModel.buatCaption).toHaveBeenCalled();
        expect(subscriptionModel.recordUsage).toHaveBeenCalledWith(1);

        expect(res.redirect).toHaveBeenCalledWith(
            '/caption/hasil/10'
        );
    });

    it('menolak input yang kosong', async () => {
        req.body = {
            namaProduk: '',
            keunggulan: '',
            gayaBahasa: 'menarik'
        };

        await controller.buatCaption(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(geminiService.generateCaption).not.toHaveBeenCalled();
    });

    it('menolak nama produk lebih dari 150 karakter', async () => {
        req.body = {
            namaProduk: 'A'.repeat(151),
            keunggulan: 'Renyah dan gurih',
            gayaBahasa: 'menarik'
        };

        await controller.buatCaption(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(geminiService.generateCaption).not.toHaveBeenCalled();
    });

    it('menolak gaya bahasa yang tidak valid', async () => {
        req.body = {
            namaProduk: 'Keripik Tempe',
            keunggulan: 'Renyah dan gurih',
            gayaBahasa: 'humoris'
        };

        await controller.buatCaption(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(geminiService.generateCaption).not.toHaveBeenCalled();
    });

    it('menangani kegagalan dari Gemini', async () => {
        req.body = {
            namaProduk: 'Keripik Tempe Balado',
            keunggulan: 'Pedas dan renyah',
            gayaBahasa: 'santai'
        };

        geminiService.generateCaption.mockRejectedValue(
            new Error('Gemini API error')
        );

        await controller.buatCaption(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(captionModel.buatCaption).not.toHaveBeenCalled();
        expect(subscriptionModel.recordUsage).not.toHaveBeenCalled();
    });
});
