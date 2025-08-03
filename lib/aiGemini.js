// Modul integrasi AI Gemini (real API)
const axios = require('axios');

async function getGeminiSummary(data) {
  // Ganti dengan endpoint Gemini dan API key kamu
  const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';
  const API_KEY = process.env.GEMINI_API_KEY || 'ISI_API_KEY_KAMU';

  try {
    const promptText = `
Anda adalah asisten keuangan digital profesional dan ramah. Tugas Anda adalah menganalisis data transaksi keuangan berikut (pemasukan, pengeluaran, kategori, akun, dan catatan) milik user. Berikan saran praktis yang bisa dilakukan user untuk meningkatkan kesehatan finansialnya. Gunakan bahasa yang mudah dipahami, tidak terlalu formal, dan tetap membangun semangat positif.

Data transaksi:
${JSON.stringify(data.transactions, null, 2)}

Berikan output dengan 1 paragraf yang mencakup 5 hal berikut:
1. Ringkasan singkat
2. Hal yang perlu diperbaiki
3. Hal yang perlu ditingkatkan
4. Saran
5. Prediksi keuangan user 1 bulan ke depan.

Berikan output dengan bahasa yang singkat, padat, dan jelas. Jangan terlalu panjang.
`;
    const response = await axios.post(
      GEMINI_API_URL,
      {
        contents: [
          {
            parts: [
              { text: promptText }
            ]
          }
        ]
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'X-goog-api-key': API_KEY
        }
      }
    );
    // Ambil hasil dari response Gemini
    const candidates = response.data.candidates;
    if (candidates && candidates[0] && candidates[0].content && candidates[0].content.parts && candidates[0].content.parts[0].text) {
      return candidates[0].content.parts[0].text;
    }
    return JSON.stringify(response.data);
  } catch (err) {
    console.error('Gemini API error:', err.message);
    return 'Gagal mendapatkan saran dari AI Gemini.';
  }
}

async function getGeminiReport(data) {
  const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';
  const API_KEY = process.env.GEMINI_API_KEY || 'ISI_API_KEY_KAMU';

  try {
    const promptText = `
Anda adalah asisten keuangan profesional yang bertugas membuat laporan keuangan komprehensif. Analisis data transaksi berikut dan berikan laporan lengkap yang mencakup pemasukan dan pengeluaran. Gunakan bahasa formal namun mudah dipahami.

Data transaksi:
${JSON.stringify(data.transactions, null, 2)}

Berikan laporan dengan format berikut:

1. RINGKASAN EKSEKUTIF
   - Total pemasukan dan pengeluaran dalam periode
   - Persentase perubahan dari periode sebelumnya
   - Saldo akhir dan pergerakannya

2. ANALISIS PEMASUKAN
   - Sumber pemasukan utama (top 3) dengan persentase
   - Tren pemasukan (naik/turun) dengan persentase
   - Stabilitas sumber pemasukan

3. ANALISIS PENGELUARAN
   - Kategori pengeluaran terbesar (top 3) dengan persentase
   - Pengeluaran yang mengalami kenaikan signifikan
   - Area pengeluaran yang bisa dioptimalkan

4. METRIK KEUANGAN
   - Rasio pengeluaran terhadap pemasukan
   - Tingkat tabungan (saving rate)
   - Kesehatan arus kas

5. REKOMENDASI
   - Langkah optimasi pemasukan
   - Efisiensi pengeluaran
   - Target keuangan jangka pendek (1-3 bulan)

Berikan data kuantitatif yang spesifik (angka dan persentase) untuk setiap poin analisis. Fokus pada perbandingan dan tren.
`;
    const response = await axios.post(
      GEMINI_API_URL,
      {
        contents: [
          {
            parts: [
              { text: promptText }
            ]
          }
        ]
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'X-goog-api-key': API_KEY
        }
      }
    );
    const candidates = response.data.candidates;
    if (candidates && candidates[0] && candidates[0].content && candidates[0].content.parts && candidates[0].content.parts[0].text) {
      return candidates[0].content.parts[0].text;
    }
    return JSON.stringify(response.data);
  } catch (err) {
    console.error('Gemini API error:', err.message);
    return 'Gagal mendapatkan laporan dari AI Gemini.';
  }
}

module.exports = { getGeminiSummary, getGeminiReport };
