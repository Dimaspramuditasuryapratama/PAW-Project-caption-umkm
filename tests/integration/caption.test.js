
import {
    describe,
    it,
    expect,
    vi,
    beforeEach
} from 'vitest';

const express = require('express');
const session = require('express-session');
const request = require('supertest');

const { requireLogin } = require('../../middlewares/authMiddleware');
const createCaptionRoutes = require('../../routes/captionRoutes.factory');
const createCaptionController = require('../../controllers/captionController.factory');

describe('Integration Testing Caption', () => {
    let app;
    let geminiService;
    let captionModel;
    let subscriptionModel;

    beforeEach(() => {
        geminiService = {
            generateCaption: vi.fn()
        };

        captionModel = {
            buatCaption: vi.fn(),
            getCaptionById: vi.fn(),
            getAllCaption: vi.fn()
        };

        subscriptionModel = {
            recordUsage: vi.fn()
        };

        const captionController = createCaptionController({
            captionModel,
            geminiService,
            subscriptionModel
        });

        // Middleware kuota tiruan agar tidak mengakses database
        const checkQuota = (req, res, next) => next();

        app = express();

        app.use(express.json());
        app.use(express.urlencoded({ extended: true }));

        app.use(session({
            secret: 'integration-test-secret',
            resave: false,
            saveUninitialized: false
        }));

        // Simulasi login khusus pengujian
        app.post('/test/login', (req, res) => {
            req.session.userId = 1;
            res.status(200).json({
                message: 'Login simulasi berhasil.'
            });
        });

        app.use('/caption', createCaptionRoutes({
            captionController,
            requireLogin,
            checkQuota
        }));
    });

    it('menolak pembuatan caption jika belum login', async () => {
        const response = await request(app)
            .post('/caption/buat')
            .send({
                namaProduk: 'Keripik Tempe Original',
                keunggulan: 'Renyah dan gurih',
                gayaBahasa: 'menarik'
            });

        expect(response.status).toBe(302);
        expect(response.headers.location).toBe('/login');
        expect(geminiService.generateCaption).not.toHaveBeenCalled();
    });

    it('berhasil membuat caption jika sudah login', async () => {
        const agent = request.agent(app);

        await agent.post('/test/login').expect(200);

        geminiService.generateCaption.mockResolvedValue(
            'Keripik Tempe Original, renyah dan gurih!'
        );

        captionModel.buatCaption.mockResolvedValue({
            id: 10
        });

        subscriptionModel.recordUsage.mockResolvedValue({});

        const response = await agent
            .post('/caption/buat')
            .send({
                namaProduk: 'Keripik Tempe Original',
                keunggulan: 'Renyah dan gurih',
                gayaBahasa: 'menarik'
            });

        expect(response.status).toBe(302);
        expect(response.headers.location).toBe('/caption/hasil/10');

        expect(geminiService.generateCaption).toHaveBeenCalled();
        expect(captionModel.buatCaption).toHaveBeenCalled();
        expect(subscriptionModel.recordUsage).toHaveBeenCalledWith(1);
    });

    it('menolak input caption yang tidak valid', async () => {
        const agent = request.agent(app);

        await agent.post('/test/login').expect(200);

        const response = await agent
            .post('/caption/buat')
            .send({
                namaProduk: '',
                keunggulan: '',
                gayaBahasa: 'menarik'
            });

        expect(response.status).toBe(400);
        expect(geminiService.generateCaption).not.toHaveBeenCalled();
    });

    it('menangani kegagalan layanan Gemini', async () => {
        const agent = request.agent(app);

        await agent.post('/test/login').expect(200);

        geminiService.generateCaption.mockRejectedValue(
            new Error('Gemini API error')
        );

        const response = await agent
            .post('/caption/buat')
            .send({
                namaProduk: 'Keripik Tempe Balado',
                keunggulan: 'Pedas dan renyah',
                gayaBahasa: 'santai'
            });

        expect(response.status).toBe(500);
        expect(captionModel.buatCaption).not.toHaveBeenCalled();
        expect(subscriptionModel.recordUsage).not.toHaveBeenCalled();
    });
});
