const { setSession, clearSession } = require('../lib/functions')
const { template: templateController, category: categoryController, account: accountController } = require('../controllers')
const { formatCurrency } = require('../utils')

const handleTemplateSession = async (WaziumBot, session, text, rowId, from, userId) => {
    if (session.step === 1) {
        session.name = text
        session.step = 2
        setSession(userId, session)
        const typeSection = [{
            title: 'Pilih Jenis Transaksi',
            rows: [
                { title: 'Pemasukan', rowId: 'income' },
                { title: 'Pengeluaran', rowId: 'expense' }
            ]
        }]
        await WaziumBot.sendButtonListMessage(from, 'Pilih jenis transaksi:', '', 'Jenis Transaksi', 'Pilih', typeSection)
        return true
    }

    if (session.step === 2) {
        const validTypes = ['income', 'expense']
        const input = rowId || text
        if (!validTypes.includes(input)) {
            const typeSection = [{
                title: 'Pilih Jenis Transaksi',
                rows: [
                    { title: 'Pemasukan', rowId: 'income' },
                    { title: 'Pengeluaran', rowId: 'expense' }
                ]
            }]
            await WaziumBot.sendButtonListMessage(from, 'Pilih jenis transaksi (hanya dari tombol):', '', 'Jenis Transaksi', 'Pilih', typeSection)
            return true
        }
        session.type = input
        session.step = 3
        setSession(userId, session)

        const categories = await categoryController.listCategories(userId)
        const filteredCats = categories.filter(c => c.type === input)
        const catSection = [{
            title: 'Pilih Kategori',
            rows: filteredCats.map(c => ({ title: c.name, rowId: c.id }))
        }]
        await WaziumBot.sendButtonListMessage(from, 'Pilih kategori:', '', 'Kategori', 'Pilih', catSection)
        return true
    }

    if (session.step === 3) {
        session.categoryId = rowId || text
        session.step = 4
        setSession(userId, session)

        const accounts = await accountController.listAccounts(userId)
        const accSection = [{
            title: 'Pilih Akun',
            rows: accounts.map(a => ({ title: a.name, rowId: a.id }))
        }]
        await WaziumBot.sendButtonListMessage(from, 'Pilih akun:', '', 'Akun', 'Pilih', accSection)
        return true
    }

    if (session.step === 4) {
        session.accountId = rowId || text
        session.step = 5
        setSession(userId, session)
        await WaziumBot.sendText(from, 'Masukkan jumlah (angka):')
        return true
    }

    if (session.step === 5) {
        const amount = Number(text)
        if (isNaN(amount) || amount <= 0) {
            await WaziumBot.sendText(from, 'Jumlah harus berupa angka lebih dari 0. Masukkan lagi:')
            return true
        }
        session.amount = amount
        session.step = 6
        setSession(userId, session)
        await WaziumBot.sendButtonMessage(from, 'Masukkan catatan (atau klik tombol jika tidak ada):', '', '', [
            { buttonId: 'no_note', buttonText: { displayText: 'Tidak Ada' } }
        ])
        return true
    }

    if (session.step === 6) {
        let note = text
        if (text === 'Tidak Ada' || text === 'no_note') note = ''
        session.note = note

        // Create template
        await templateController.createTemplate(userId, {
            name: session.name,
            type: session.type,
            amount: session.amount,
            categoryId: session.categoryId,
            accountId: session.accountId,
            note: session.note
        })

        await WaziumBot.sendText(from, `✅ Template berhasil dibuat:\nNama: ${session.name}\nJenis: ${session.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}\nJumlah: ${formatCurrency(session.amount)}\nKategori: ${session.categoryId}\nAkun: ${session.accountId}${session.note ? `\nCatatan: ${session.note}` : ''}`)
        clearSession(userId)
        await WaziumBot.sendButtonMessage(
            from,
            'Tekan tombol di bawah untuk kembali ke menu utama.',
            '', '',
            [{ buttonId: '.menu', buttonText: { displayText: 'Kembali ke Menu' } }]
        )
        return true
    }

    return false
}

const handleTemplateCommands = async (WaziumBot, command, text, rowId, from, userId) => {
    switch (command) {
        case 'template':
        case 'templat': {
            const sections = [
                {
                    title: 'Menu Template',
                    rows: [
                        { title: 'Buat Template', rowId: '.templateadd' },
                        { title: 'Gunakan Template', rowId: '.templateuse' },
                        { title: 'Daftar Template', rowId: '.templatelist' },
                        { title: 'Hapus Template', rowId: '.templatedelete' }
                    ]
                }
            ]
            await WaziumBot.sendButtonListMessage(
                from,
                'Pilih menu template:',
                '',
                'Template Transaksi',
                'Pilih',
                sections
            )
            return true
        }

        case 'templateadd': {
            setSession(userId, { type: 'templateadd', step: 1 })
            await WaziumBot.sendText(from, 'Masukkan nama template:')
            return true
        }

        case 'templateuse': {
            const templates = await templateController.listTemplates(userId)
            if (!templates.length) {
                await WaziumBot.sendButtonMessage(
                    from,
                    'Belum ada template. Buat template baru?',
                    '', '',
                    [ { buttonId: '.templateadd', buttonText: { displayText: 'Buat Template' } } ]
                )
                return true
            }
            const section = [{
                title: 'Pilih Template',
                rows: templates.map(t => ({
                    title: `${t.name} (${t.type === 'income' ? 'Pemasukan' : 'Pengeluaran'} - ${formatCurrency(t.amount)})`,
                    rowId: `templateuse_${t.id}`
                }))
            }]
            await WaziumBot.sendButtonListMessage(
                from,
                'Pilih template untuk digunakan:',
                '',
                'Gunakan Template',
                'Pilih',
                section
            )
            return true
        }

        case 'templatelist': {
            const templates = await templateController.listTemplates(userId)
            let msg = '*Daftar Template:*\n\n'
            if (!templates.length) {
                msg += 'Belum ada template.'
            } else {
                for (const t of templates) {
                    const category = await categoryController.getCategory(userId, t.categoryId)
                    const account = await accountController.getAccount(userId, t.accountId)
                    msg += `📝 Nama: ${t.name}\n`
                    msg += `📅 ${t.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}\n`
                    msg += `💰 Jumlah: ${formatCurrency(t.amount)}\n`
                    msg += `📂 Kategori: ${category ? category.name : t.categoryId}\n`
                    msg += `🏦 Akun: ${account ? account.name : t.accountId}\n`
                    msg += `📝 Catatan: ${t.note || '-'}\n`
                    msg += `⭐ Favorit: ${t.isFavorite ? 'Ya' : 'Tidak'}\n\n`
                }
            }
            await WaziumBot.sendButtonMessage(
                from,
                msg,
                '', '',
                [
                    { buttonId: '.templateadd', buttonText: { displayText: 'Buat Template' } },
                    { buttonId: '.templatedelete', buttonText: { displayText: 'Hapus Template' } },
                    { buttonId: '.menu', buttonText: { displayText: 'Kembali ke Menu' } }
                ]
            )
            return true
        }

        case 'templatedelete': {
            const templates = await templateController.listTemplates(userId)
            if (!templates.length) {
                await WaziumBot.sendText(from, 'Belum ada template untuk dihapus.')
                return true
            }
            const section = [{
                title: 'Pilih Template untuk Dihapus',
                rows: templates.map(t => ({
                    title: `${t.name} (${t.type === 'income' ? 'Pemasukan' : 'Pengeluaran'} - ${formatCurrency(t.amount)})`,
                    rowId: `templatedelete_${t.id}`
                }))
            }]
            await WaziumBot.sendButtonListMessage(
                from,
                'Pilih template yang ingin dihapus:',
                '',
                'Hapus Template',
                'Pilih',
                section
            )
            return true
        }
    }

    if (command && command.startsWith('templateuse_')) {
        const templateId = command.replace('templateuse_', '')
        const result = await templateController.useTemplate(userId, templateId)
        if (result) {
            await WaziumBot.sendText(from, `✅ Transaksi berhasil dibuat dari template:\nJenis: ${result.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}\nJumlah: ${formatCurrency(result.amount)}\nKategori: ${result.categoryId}\nAkun: ${result.accountId}${result.note ? `\nCatatan: ${result.note}` : ''}`)
        } else {
            await WaziumBot.sendText(from, 'Template tidak ditemukan.')
        }
        return true
    }

    if (command && command.startsWith('templatedelete_')) {
        const templateId = command.replace('templatedelete_', '')
        const result = await templateController.deleteTemplate(userId, templateId)
        if (result) {
            await WaziumBot.sendText(from, 'Template berhasil dihapus.')
        } else {
            await WaziumBot.sendText(from, 'Template tidak ditemukan.')
        }
        return true
    }

    return false
}

module.exports = {
    handleTemplateSession,
    handleTemplateCommands
}
