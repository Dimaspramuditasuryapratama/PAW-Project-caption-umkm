
const logger = (req, res, next) => {
    const waktuMulai = Date.now();
    const timestamp = new Date().toLocaleString('id-ID');

    res.on('finish', () => {
        const durasi = Date.now() - waktuMulai;

        console.log('========== REQUEST LOGGER ==========');
        console.log(`Timestamp : ${timestamp}`);
        console.log(`Method    : ${req.method}`);
        console.log(`Path      : ${req.originalUrl}`);
        console.log(`Status    : ${res.statusCode}`);
        console.log(`Duration  : ${durasi} ms`);
        console.log('====================================');
    });

    next();
};

module.exports = logger;
