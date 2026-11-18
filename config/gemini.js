
require('dotenv').config();

const { GoogleGenAI } = require('@google/genai');

// Memeriksa ketersediaan API Key
if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY belum diatur di file .env');
}

// Menghubungkan aplikasi dengan Google Gemini
const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

// Mengekspor konfigurasi Gemini
module.exports = ai;
