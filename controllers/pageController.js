
const beranda = (req, res) => {
    res.render('beranda');
};

const formCaption = (req, res) => {
    res.render('form-caption');
};

const notifikasi = (req, res) => {
    res.render('notifikasi');
};

module.exports = {
    beranda,
    formCaption,
    notifikasi
};
