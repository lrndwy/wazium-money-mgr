const { transaction: transactionController, category: categoryController, account: accountController } = require('../controllers')
const { formatCurrency } = require('../utils')
const { v4: uuidv4 } = require('uuid')

const handleBulkInput = async (WaziumBot, text, from, userId) => {
    // Format: .bulk
    // Followed by multiple lines of: <jumlah> <kategori> <akun> [catatan]
    if (!text.startsWith('.bulk\n')) return false

    const lines = text.slice(6).split('\n').filter(line => line.trim())
    if (!lines.length) {
        await WaziumBot.sendText(from, 'Format: .bulk\n<jumlah> <kategori> <akun> [catatan]\n<jumlah> <kategori> <akun> [catatan]\n...')
        return true
    }

    const categories = await categoryController.listCategories(userId)
    const accounts = await accountController.listAccounts(userId)
    const results = []
    const errors = []

    for (const line of lines) {
        const parts = line.split(' ')
        if (parts.length < 3) {
            errors.push(`Baris tidak valid: ${line}\nFormat: <jumlah> <kategori> <akun> [catatan]`)
            continue
        }

        const amount = Number(parts[0])
        if (isNaN(amount) || amount <= 0) {
            errors.push(`Jumlah tidak valid: ${parts[0]} (${line})`)
            continue
        }

        const categoryName = parts[1].toLowerCase()
        const accountName = parts[2].toLowerCase()
        const note = parts.slice(3).join(' ')

        // Find category
        const category = categories.find(c => c.name.toLowerCase() === categoryName)
        if (!category) {
            errors.push(`Kategori tidak ditemukan: ${parts[1]} (${line})`)
            continue
        }

        // Find account
        const account = accounts.find(a => a.name.toLowerCase() === accountName)
        if (!account) {
            errors.push(`Akun tidak ditemukan: ${parts[2]} (${line})`)
            continue
        }

        // Create transaction
        const transaction = {
            id: uuidv4(),
            type: category.type,
            amount,
            categoryId: category.id,
            accountId: account.id,
            note,
            date: new Date().toISOString()
        }

        try {
            await transactionController.createTransaction(userId, transaction)
            results.push({
                type: category.type,
                amount,
                category: category.name,
                account: account.name,
                note
            })
        } catch (error) {
            errors.push(`Error saat menyimpan transaksi: ${line}\n${error.message}`)
        }
    }

    // Send summary
    let summary = '*Ringkasan Bulk Input:*\n\n'

    if (results.length) {
        summary += '✅ *Transaksi Berhasil:*\n'
        results.forEach((r, i) => {
            summary += `${i + 1}. ${r.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}\n`
            summary += `   💰 ${formatCurrency(r.amount)}\n`
            summary += `   📂 ${r.category}\n`
            summary += `   🏦 ${r.account}\n`
            if (r.note) summary += `   📝 ${r.note}\n`
            summary += '\n'
        })
    }

    if (errors.length) {
        summary += '\n❌ *Error:*\n'
        errors.forEach((err, i) => {
            summary += `${i + 1}. ${err}\n`
        })
    }

    await WaziumBot.sendText(from, summary)
    return true
}

const handleBulkInputHelp = async (WaziumBot, from) => {
    const helpText = `*Panduan Bulk Input*

Format:
.bulk
<jumlah> <kategori> <akun> [catatan]
<jumlah> <kategori> <akun> [catatan]
...

Contoh:
.bulk
50000 makan bca makan siang
25000 transport gopay grab
100000 belanja alfa mart

Tips:
• Setiap transaksi di baris baru
• Jumlah harus angka tanpa titik/koma
• Nama kategori dan akun harus sesuai yang ada
• Catatan bersifat opsional
• Gunakan .categorylist untuk lihat daftar kategori
• Gunakan .accountlist untuk lihat daftar akun`

    await WaziumBot.sendText(from, helpText)
    return true
}

module.exports = {
    handleBulkInput,
    handleBulkInputHelp
}
