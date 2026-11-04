
let riwayatCaption = [];

const buatCaption = (data) => {
    const { namaProduk, keunggulan, gayaBahasa } = data;

    let caption = '';

    if (gayaBahasa === 'santai') {
        caption = `${namaProduk} siap menemani harimu! ${keunggulan}. Yuk, cobain sekarang!`;
    } else if (gayaBahasa === 'formal') {
        caption = `Nikmati ${namaProduk} dengan keunggulan ${keunggulan}. Pilihan tepat untuk Anda.`;
    } else {
        caption = `✨ ${namaProduk} ✨\n${keunggulan}.\nYuk, dapatkan sekarang sebelum kehabisan!`;
    }

    const hasil = {
        id: Date.now(),
        namaProduk,
        keunggulan,
        gayaBahasa,
        hasilCaption: caption,
        tanggal: new Date().toLocaleString('id-ID')
    };

    riwayatCaption.push(hasil);

    return hasil;
};

const getAllCaption = () => {
    return riwayatCaption;
};

const getCaptionById = (id) => {
    return riwayatCaption.find(item => item.id === Number(id));
};

module.exports = {
    buatCaption,
    getAllCaption,
    getCaptionById
};
