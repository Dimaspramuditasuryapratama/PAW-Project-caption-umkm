
import {
    describe,
    it,
    expect,
    vi,
    beforeEach
} from 'vitest';

const createAuthController = require(
    '../../../controllers/authController.factory'
);

describe('Unit Testing Auth Controller', () => {
    let bcrypt;
    let pool;
    let controller;
    let req;
    let res;

    beforeEach(() => {
        bcrypt = {
            hash: vi.fn(),
            compare: vi.fn()
        };

        pool = {
            query: vi.fn()
        };

        controller = createAuthController({
            bcrypt,
            pool
        });

        req = {
            body: {},
            session: {
                destroy: vi.fn((callback) => callback(null))
            }
        };

        res = {
            render: vi.fn(),
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis(),
            redirect: vi.fn()
        };
    });

    it('menampilkan halaman register', () => {
        controller.showRegister(req, res);

        expect(res.render).toHaveBeenCalledWith('register');
    });

    it('menampilkan halaman login', () => {
        controller.showLogin(req, res);

        expect(res.render).toHaveBeenCalledWith('login');
    });

    it('menolak register jika kolom kosong', async () => {
        req.body = {
            nama: '',
            email: '',
            password: ''
        };

        await controller.register(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith(
            'Semua kolom wajib diisi.'
        );
    });

    it('menolak password kurang dari 6 karakter', async () => {
        req.body = {
            nama: 'Kevin',
            email: 'kevin@example.com',
            password: '123'
        };

        await controller.register(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith(
            'Password minimal 6 karakter.'
        );
    });

    it('menolak email yang sudah terdaftar', async () => {
        req.body = {
            nama: 'Kevin',
            email: 'kevin@example.com',
            password: 'password123'
        };

        pool.query.mockResolvedValueOnce({
            rows: [{ id: 1 }]
        });

        await controller.register(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.send).toHaveBeenCalledWith(
            'Email sudah terdaftar.'
        );

        expect(bcrypt.hash).not.toHaveBeenCalled();
    });

    it('berhasil melakukan register dan memberikan paket Free', async () => {
        req.body = {
            nama: 'Pengguna Baru',
            email: 'baru@example.com',
            password: 'password123'
        };

        pool.query
            .mockResolvedValueOnce({ rows: [] })
            .mockResolvedValueOnce({ rows: [{ id: 10 }] })
            .mockResolvedValueOnce({ rows: [{ id: 1 }] })
            .mockResolvedValueOnce({ rows: [] });

        bcrypt.hash.mockResolvedValue('hashed-password');

        await controller.register(req, res);

        expect(bcrypt.hash).toHaveBeenCalledWith(
            'password123',
            10
        );

        expect(pool.query).toHaveBeenCalledTimes(4);
        expect(res.redirect).toHaveBeenCalledWith('/login');
    });

    it('berhasil login jika email dan password benar', async () => {
        req.body = {
            email: 'kevin@example.com',
            password: 'password123'
        };

        pool.query.mockResolvedValue({
            rows: [{
                id: 1,
                nama: 'Kevin',
                password_hash: 'hashed-password'
            }]
        });

        bcrypt.compare.mockResolvedValue(true);

        await controller.login(req, res);

        expect(req.session.userId).toBe(1);
        expect(req.session.nama).toBe('Kevin');
        expect(res.redirect).toHaveBeenCalledWith('/');
    });

    it('menolak login jika email tidak ditemukan', async () => {
        req.body = {
            email: 'tidakada@example.com',
            password: 'password123'
        };

        pool.query.mockResolvedValue({
            rows: []
        });

        await controller.login(req, res);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.send).toHaveBeenCalledWith(
            'Email atau password salah.'
        );

        expect(bcrypt.compare).not.toHaveBeenCalled();
    });

    it('menolak login jika password salah', async () => {
        req.body = {
            email: 'kevin@example.com',
            password: 'password-salah'
        };

        pool.query.mockResolvedValue({
            rows: [{
                id: 1,
                nama: 'Kevin',
                password_hash: 'hashed-password'
            }]
        });

        bcrypt.compare.mockResolvedValue(false);

        await controller.login(req, res);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.send).toHaveBeenCalledWith(
            'Email atau password salah.'
        );
    });

    it('berhasil logout', () => {
        controller.logout(req, res);

        expect(req.session.destroy).toHaveBeenCalled();
        expect(res.redirect).toHaveBeenCalledWith('/login');
    });

    it('menangani kegagalan logout', () => {
        req.session.destroy.mockImplementation((callback) => {
            callback(new Error('Session error'));
        });

        controller.logout(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.send).toHaveBeenCalledWith('Gagal logout.');
    });
});
