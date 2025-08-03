// Controller AI Gemini
const { db, initDB } = require('../lib/db')
const { Category } = require('../models')
const { Account } = require('../models')

function stripMarkdown(text) {
  if (!text) return '';

  // Fungsi untuk mengubah heading menjadi teks biasa
  function processHeading(line) {
    // Jika line adalah heading (ditandai dengan ** di awal dan akhir, atau huruf kapital semua)
    if ((line.startsWith('**') && line.endsWith('**')) || /^[A-Z\s\d.:]+$/.test(line)) {
      // Hapus ** dan tambahkan titik dua jika belum ada
      line = line.replace(/\*\*/g, '').trim();
      return line + (line.endsWith(':') ? '' : ':');
    }
    return line;
  }

  // Fungsi untuk mengubah bullet points menjadi format standar
  function processBulletPoint(line) {
    // Jika line adalah bullet point (ditandai dengan * di awal)
    if (line.trim().startsWith('*')) {
      // Hapus * dan ganti dengan bullet point standar
      return '• ' + line.replace(/^\s*\*\s*/, '').trim();
    }
    return line;
  }

  // Proses teks baris per baris
  let lines = text.split('\n');
  let cleanLines = lines.map(line => {
    // Hapus semua markdown formatting
    let cleanLine = line
      // Hapus semua kombinasi asterisk
      .replace(/\*\*\*([^*]+)\*\*\*/g, '$1')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\*([^*]+)\*/g, '$1')
      .replace(/\*/g, '')
      // Hapus semua kombinasi underscore
      .replace(/___([^_]+)___/g, '$1')
      .replace(/__([^_]+)__/g, '$1')
      .replace(/_([^_]+)_/g, '$1')
      .replace(/_/g, '')
      // Hapus karakter markdown lainnya
      .replace(/`([^`]+)`/g, '$1')
      .replace(/`/g, '')
      .replace(/\[|\]|\(|\)/g, '')
      .replace(/^>\s?/g, '')
      .replace(/^#+\s?/g, '')
      // Hapus karakter khusus
      .replace(/[\u200B-\u200D\uFEFF]/g, '')
      .trim();

    // Proses heading dan bullet points
    cleanLine = processHeading(cleanLine);
    cleanLine = processBulletPoint(cleanLine);

    return cleanLine;
  });

  // Gabungkan kembali dan bersihkan
  let result = cleanLines
    .filter(line => line.length > 0) // Hapus baris kosong
    .join('\n')
    .replace(/\n{3,}/g, '\n\n') // Max 2 baris kosong berturut-turut
    .replace(/\s+/g, ' ') // Normalisasi spasi dalam satu baris
    .trim();

  return result;
}

module.exports = {
  async getGeminiAdvice(data) {
    try {
      // Enrich transaksi dengan nama kategori dan akun
      await initDB()
      const categories = db.data.categories || []
      const accounts = db.data.accounts || []
      const catMap = Object.fromEntries(categories.map(c => [c.id, c.name]))
      const accMap = Object.fromEntries(accounts.map(a => [a.id, a.name]))
      const enriched = (data.transactions || []).map(t => ({
        ...t,
        category: catMap[t.categoryId] || t.categoryId,
        account: accMap[t.accountId] || t.accountId
      }))

      // Kirim data ke AI Gemini
      const { getGeminiSummary } = require('../lib/aiGemini')
      const result = await getGeminiSummary({ transactions: enriched })

      // Bersihkan format markdown
      let cleanResult = stripMarkdown(result)
        .split('\n')
        .map(line => {
          // Tambahan pembersihan untuk setiap baris
          return line
            .replace(/^\d+\.\s+/, '') // Hapus nomor list di awal
            .replace(/^[A-Z\s]+:/, (match) => match.charAt(0) + match.slice(1).toLowerCase()) // Normalisasi kapitalisasi
            .trim();
        })
        .filter(line => line.length > 0)
        .join('\n');

      // Final cleaning
      cleanResult = cleanResult
        .replace(/([.:])([A-Z])/g, '$1 $2') // Tambah spasi setelah titik/titik dua jika diikuti huruf kapital
        .replace(/\s+/g, ' ') // Normalisasi spasi
        .replace(/\n\s+/g, '\n') // Hapus spasi di awal baris
        .trim();

      return cleanResult;
    } catch (error) {
      console.error('Error in getGeminiAdvice:', error);
      return 'Gagal mendapatkan saran dari AI Gemini.';
    }
  },
};
