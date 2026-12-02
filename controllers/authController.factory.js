
const createAuthController = ({ bcrypt, pool }) => {

    // HALAMAN REGISTER
    const showRegister = (req, res) => {
        res.render('register');
    };

    // PROSES REGISTER
    const register = async (req, res) => {
        try {
            const { nama, email, password } = req.body;

            if (!nama || !email || !password) {
                return res.status(400).send('Semua kolom wajib diisi.');
            }

            if (password.length < 6) {
                return res.status(400).send('Password minimal 6 karakter.');
            }

            const existingUser = await pool.query(
                'SELECT id FROM users WHERE email = $1',
                [email]
            );

            if (existingUser.rows.length > 0) {
                return res.status(400).send('Email sudah terdaftar.');
            }

            const passwordHash = await bcrypt.hash(password, 10);

            const result = await pool.query(
                `INSERT INTO users (nama, email, password_hash)
                 VALUES ($1, $2, $3)
                 RETURNING id`,
                [nama, email, passwordHash]
            );

            const userId = result.rows[0].id;

            const freePlan = await pool.query(
                `SELECT id FROM subscription_plans
                 WHERE nama_paket = 'Free'`
            );

            await pool.query(
                `INSERT INTO user_subscriptions
                 (user_id, plan_id, tanggal_mulai)
                 VALUES ($1, $2, CURRENT_TIMESTAMP)`,
                [userId, freePlan.rows[0].id]
            );

            return res.redirect('/login');

        } catch (error) {
            console.error('Register error:', error);
            return res.status(500).send(
                'Terjadi kesalahan saat registrasi.'
            );
        }
    };

    // HALAMAN LOGIN
    const showLogin = (req, res) => {
        res.render('login');
    };

    // PROSES LOGIN
    const login = async (req, res) => {
        try {
            const { email, password } = req.body;

            const result = await pool.query(
                'SELECT * FROM users WHERE email = $1',
                [email]
            );

            if (result.rows.length === 0) {
                return res.status(401).send(
                    'Email atau password salah.'
                );
            }

            const user = result.rows[0];

            const passwordValid = await bcrypt.compare(
                password,
                user.password_hash
            );

            if (!passwordValid) {
                return res.status(401).send(
                    'Email atau password salah.'
                );
            }

            req.session.userId = user.id;
            req.session.nama = user.nama;

            return res.redirect('/');
            
        } catch (error) {
            console.error('Login error:', error);
            return res.status(500).send(
                'Terjadi kesalahan saat login.'
            );
        }
    };

    // LOGOUT
    const logout = (req, res) => {
        req.session.destroy((error) => {
            if (error) {
                return res.status(500).send('Gagal logout.');
            }

            res.redirect('/login');
        });
    };

    return {
        showRegister,
        register,
        showLogin,
        login,
        logout
    };
};

module.exports = createAuthController;
