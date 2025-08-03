const { transaction: transactionController, category: categoryController, account: accountController, template: templateController } = require('../controllers')
const { formatCurrency } = require('../utils')
const { v4: uuidv4 } = require('uuid')

const handleFavoriteCommands = async (WaziumBot, command, text, rowId, from, userId) => {
    switch (command) {
        case 'favorite':
        case 'fav': {
            const sections = [
                {
                    title: 'Menu Favorit',
                    rows: [
                        { title: 'Transaksi Favorit', rowId: '.favlist' },
                        { title: 'Template Favorit', rowId: '.favtemplate' },
                        { title: 'Tambah ke Favorit', rowId: '.favadd' },
                        { title: 'Hapus dari Favorit', rowId: '.favdelete' }
                    ]
                }
            ]
            await WaziumBot.sendButtonListMessage(
                from,
                'Pilih menu favorit:',
                '',
                'Menu Favorit',
                'Pilih',
                sections
            )
            return true
        }

        case 'favlist': {
            const templates = await templateController.getFavorites(userId)
            let msg = '*Daftar Favorit:*\n\n'
            if (!templates.length) {
                msg += 'Belum ada transaksi favorit.'
            } else {
                for (const t of templates) {
                    const category = await categoryController.getCategory(userId, t.categoryId)
                    const account = await accountController.getAccount(userId, t.accountId)
                    msg += `📝 Nama: ${t.name}\n`
                    msg += `📅 ${t.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}\n`
                    msg += `💰 Jumlah: ${formatCurrency(t.amount)}\n`
                    msg += `📂 Kategori: ${category ? category.name : t.categoryId}\n`
                    msg += `🏦 Akun: ${account ? account.name : t.accountId}\n`
                    msg += `📝 Catatan: ${t.note || '-'}\n\n`
                }
            }
            await WaziumBot.sendButtonMessage(
                from,
                msg,
                '', '',
                [
                    { buttonId: '.favadd', buttonText: { displayText: 'Tambah Favorit' } },
                    { buttonId: '.favdelete', buttonText: { displayText: 'Hapus Favorit' } },
                    { buttonId: '.menu', buttonText: { displayText: 'Kembali ke Menu' } }
                ]
            )
            return true
        }

        case 'favtemplate': {
            const templates = await templateController.getFavorites(userId)
            if (!templates.length) {
                await WaziumBot.sendText(from, 'Belum ada template favorit.')
                return true
            }
            const section = [{
                title: 'Pilih Template Favorit',
                rows: templates.map(t => ({
                    title: `${t.name} (${t.type === 'income' ? 'Pemasukan' : 'Pengeluaran'} - ${formatCurrency(t.amount)})`,
                    rowId: `templateuse_${t.id}`
                }))
            }]
            await WaziumBot.sendButtonListMessage(
                from,
                'Pilih template favorit untuk digunakan:',
                '',
                'Template Favorit',
                'Pilih',
                section
            )
            return true
        }

        case 'favadd': {
            const templates = await templateController.listTemplates(userId)
            const nonFavorites = templates.filter(t => !t.isFavorite)
            if (!nonFavorites.length) {
                await WaziumBot.sendText(from, 'Semua template sudah menjadi favorit.')
                return true
            }
            const section = [{
                title: 'Pilih Template untuk Ditambahkan ke Favorit',
                rows: nonFavorites.map(t => ({
                    title: `${t.name} (${t.type === 'income' ? 'Pemasukan' : 'Pengeluaran'} - ${formatCurrency(t.amount)})`,
                    rowId: `favadd_${t.id}`
                }))
            }]
            await WaziumBot.sendButtonListMessage(
                from,
                'Pilih template yang ingin ditambahkan ke favorit:',
                '',
                'Tambah Favorit',
                'Pilih',
                section
            )
            return true
        }

        case 'favdelete': {
            const templates = await templateController.getFavorites(userId)
            if (!templates.length) {
                await WaziumBot.sendText(from, 'Belum ada template favorit untuk dihapus.')
                return true
            }
            const section = [{
                title: 'Pilih Template untuk Dihapus dari Favorit',
                rows: templates.map(t => ({
                    title: `${t.name} (${t.type === 'income' ? 'Pemasukan' : 'Pengeluaran'} - ${formatCurrency(t.amount)})`,
                    rowId: `favdelete_${t.id}`
                }))
            }]
            await WaziumBot.sendButtonListMessage(
                from,
                'Pilih template yang ingin dihapus dari favorit:',
                '',
                'Hapus Favorit',
                'Pilih',
                section
            )
            return true
        }
    }

    if (command && command.startsWith('favadd_')) {
        const templateId = command.replace('favadd_', '')
        const result = await templateController.toggleFavorite(userId, templateId)
        if (result) {
            await WaziumBot.sendText(from, 'Template berhasil ditambahkan ke favorit.')
        } else {
            await WaziumBot.sendText(from, 'Template tidak ditemukan.')
        }
        return true
    }

    if (command && command.startsWith('favdelete_')) {
        const templateId = command.replace('favdelete_', '')
        const result = await templateController.toggleFavorite(userId, templateId)
        if (result) {
            await WaziumBot.sendText(from, 'Template berhasil dihapus dari favorit.')
        } else {
            await WaziumBot.sendText(from, 'Template tidak ditemukan.')
        }
        return true
    }

    return false
}

module.exports = {
    handleFavoriteCommands
}
