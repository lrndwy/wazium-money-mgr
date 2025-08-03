const { transaction: transactionController, category: categoryController, account: accountController } = require('../controllers')
const { formatCurrency } = require('../utils')

const shortcuts = {
    // Menu shortcuts
    'm': 'menu',
    'h': 'help',
    'f': 'favorite',
    'r': 'report',
    'hist': 'history',

    // Transaction shortcuts
    'i': 'addincome',
    'e': 'addexpense',
    'q': 'quickhelp',
    'b': 'bulkhelp',
    't': 'template',

    // List shortcuts
    'cat': 'categorylist',
    'acc': 'accountlist',
    'rec': 'recurring',

    // Report shortcuts
    'rep': 'report',
    'ai': 'advice',
    'pat': 'pattern'
}

const handleShortcuts = async (WaziumBot, command, text, from, userId) => {
    // Check if command is a shortcut
    if (shortcuts[command]) {
        return shortcuts[command]
    }

    // Handle auto-complete for category and account names
    if (text.startsWith('.add ')) {
        const parts = text.slice(5).split(' ')
        if (parts.length >= 2) {
            const amount = Number(parts[0])
            if (isNaN(amount) || amount <= 0) {
                return null
            }

            const categoryQuery = parts[1].toLowerCase()
            const categories = await categoryController.listCategories(userId)
            const matchingCategories = categories.filter(c =>
                c.name.toLowerCase().startsWith(categoryQuery)
            )

            if (matchingCategories.length === 1) {
                // Auto-complete category
                const category = matchingCategories[0]
                if (parts.length >= 3) {
                    const accountQuery = parts[2].toLowerCase()
                    const accounts = await accountController.listAccounts(userId)
                    const matchingAccounts = accounts.filter(a =>
                        a.name.toLowerCase().startsWith(accountQuery)
                    )

                    if (matchingAccounts.length === 1) {
                        // Auto-complete account
                        const account = matchingAccounts[0]
                        const note = parts.slice(3).join(' ')
                        return `.add ${amount} ${category.name} ${account.name}${note ? ' ' + note : ''}`
                    } else if (matchingAccounts.length > 1) {
                        // Show matching accounts
                        let msg = 'Akun yang cocok:\n'
                        matchingAccounts.forEach(a => {
                            msg += `• ${a.name}\n`
                        })
                        await WaziumBot.sendText(from, msg)
                        return null
                    }
                } else {
                    // Auto-complete category only
                    return `.add ${amount} ${category.name}`
                }
            } else if (matchingCategories.length > 1) {
                // Show matching categories
                let msg = 'Kategori yang cocok:\n'
                matchingCategories.forEach(c => {
                    msg += `• ${c.name} (${c.type === 'income' ? 'Pemasukan' : 'Pengeluaran'})\n`
                })
                await WaziumBot.sendText(from, msg)
                return null
            }
        }
    }

    return null
}

const handleShortcutHelp = async (WaziumBot, from) => {
    const helpText = `*Panduan Shortcuts*

Menu:
• .m - Menu utama
• .h - Bantuan
• .f - Menu favorit
• .r - Laporan
• .hist - Riwayat

Transaksi:
• .i - Tambah pemasukan
• .e - Tambah pengeluaran
• .q - Bantuan quick input
• .b - Bantuan bulk input
• .t - Menu template

Daftar:
• .cat - Daftar kategori
• .acc - Daftar akun
• .rec - Transaksi berulang

Laporan:
• .rep - Menu laporan
• .ai - Saran AI
• .pat - Analisis pola

Tips:
• Gunakan auto-complete saat quick input
• Ketik awal nama kategori/akun
• Bot akan menampilkan pilihan yang cocok`

    await WaziumBot.sendText(from, helpText)
    return true
}

module.exports = {
    handleShortcuts,
    handleShortcutHelp
}
