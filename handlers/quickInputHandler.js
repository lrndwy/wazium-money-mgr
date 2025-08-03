const { transaction: transactionController, category: categoryController, account: accountController } = require('../controllers')
const { formatCurrency } = require('../utils')
const { v4: uuidv4 } = require('uuid')

const handleQuickInput = async (WaziumBot, text, from, userId) => {
    // Format: .add <jumlah> <kategori> <akun> [catatan]
    // Example: .add 50000 makan bca makan siang
    if (!text.startsWith('.add ')) return false

    const parts = text.slice(5).split(' ')
    if (parts.length < 3) {
        await WaziumBot.sendText(from, 'Format: .add <jumlah> <kategori> <akun> [catatan]\nContoh: .add 50000 makan bca makan siang')
        return true
    }

    const amount = Number(parts[0])
    if (isNaN(amount) || amount <= 0) {
        await WaziumBot.sendText(from, 'Jumlah harus berupa angka lebih dari 0.')
        return true
    }

    const categoryName = parts[1].toLowerCase()
    const accountName = parts[2].toLowerCase()
    const note = parts.slice(3).join(' ')

    // Find category
    const categories = await categoryController.listCategories(userId)
    const category = categories.find(c => c.name.toLowerCase() === categoryName)
    if (!category) {
        await WaziumBot.sendText(from, `Kategori "${parts[1]}" tidak ditemukan.`)
        return true
    }

    // Find account
    const accounts = await accountController.listAccounts(userId)
    const account = accounts.find(a => a.name.toLowerCase() === accountName)
    if (!account) {
        await WaziumBot.sendText(from, `Akun "${parts[2]}" tidak ditemukan.`)
        return true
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

    await transactionController.createTransaction(userId, transaction)
    await WaziumBot.sendText(from, `✅ Transaksi berhasil dicatat:\nJenis: ${category.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}\nJumlah: ${formatCurrency(amount)}\nKategori: ${category.name}\nAkun: ${account.name}${note ? `\nCatatan: ${note}` : ''}`)
    return true
}

const handleQuickInputHelp = async (WaziumBot, from) => {
    const helpText = `*Panduan Quick Input*

Format: .add <jumlah> <kategori> <akun> [catatan]

Contoh:
• .add 50000 makan bca makan siang
• .add 1000000 gaji mandiri gaji bulan ini
• .add 25000 transport gopay grab

Tips:
• Jumlah harus angka tanpa titik/koma
• Nama kategori dan akun harus sesuai yang ada
• Catatan bersifat opsional
• Gunakan .categorylist untuk lihat daftar kategori
• Gunakan .accountlist untuk lihat daftar akun`

    await WaziumBot.sendText(from, helpText)
    return true
}

module.exports = {
    handleQuickInput,
    handleQuickInputHelp
}
