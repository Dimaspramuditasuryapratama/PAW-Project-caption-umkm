
const getStatus = (req, res) => {
    res.status(200).json({
        status: 'success',
        message: 'API Caption UMKM berjalan dengan baik',
        data: {
            aplikasi: 'Caption UMKM',
            server: 'Online'
        }
    });
};

module.exports = {
    getStatus
};
