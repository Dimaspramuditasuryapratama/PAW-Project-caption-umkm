
const produk = [
    {
        id: 1,
        nama: 'Keripik Tempe Renyah',
        kategori: 'Makanan Ringan',
        harga: 15000,
        keunggulan: 'Renyah, gurih, dan cocok untuk camilan'
    },
    {
        id: 2,
        nama: 'Keripik Pisang',
        kategori: 'Makanan Ringan',
        harga: 12000,
        keunggulan: 'Manis, renyah, dan dibuat dari pisang pilihan'
    },
    {
        id: 3,
        nama: 'Basreng Pedas',
        kategori: 'Makanan Ringan',
        harga: 10000,
        keunggulan: 'Pedas, gurih, dan cocok untuk pecinta camilan'
    },
    {
        id: 4,
        nama: 'Stik Singkong',
        kategori: 'Makanan Ringan',
        harga: 13000,
        keunggulan: 'Gurih, renyah, dan cocok dinikmati kapan saja'
    }
];

const getAllProduk = () => {
    return produk;
};

const getProdukById = (id) => {
    return produk.find(item => item.id === Number(id));
};

module.exports = {
    getAllProduk,
    getProdukById
};
