const getMainMenu = () => {
    const menuText = `🖥️ *Wazium - Asisten Keuangan Pribadi Anda* 🖥️

Selamat datang! Silakan pilih salah satu menu di bawah ini untuk mulai mengelola keuangan Anda:

📝 *Input Transaksi:*
• Quick Input (.add)
• Bulk Input (.bulk)
• Template (.t)
• Transaksi Berulang (.rec)

💰 *Transaksi:*
• Tambah Pemasukan (.i)
• Tambah Pengeluaran (.e)
• Favorit (.f)

📊 *Laporan & Analisis:*
• Laporan (.r)
• Riwayat (.hist)
• Analisis Pola (.pat)
• Saran AI (.ai)

⚙️ *Pengaturan:*
• Daftar Akun (.acc)
• Daftar Kategori (.cat)
• Bantuan (.h)

💡 Tips:
• Gunakan shortcut dalam kurung untuk akses cepat
• Ketik .h untuk melihat daftar lengkap shortcut
• Gunakan auto-complete saat quick input

_Manfaatkan fitur-fitur Wazium untuk keuangan yang lebih sehat!_`

    const sections = [
        {
            title: 'Input Transaksi',
            rows: [
                { title: 'Quick Input', rowId: '.quickhelp' },
                { title: 'Bulk Input', rowId: '.bulkhelp' },
                { title: 'Template', rowId: '.template' },
                { title: 'Transaksi Berulang', rowId: '.recurring' }
            ]
        },
        {
            title: 'Transaksi',
            rows: [
                { title: 'Tambah Pemasukan', rowId: '.addincome' },
                { title: 'Tambah Pengeluaran', rowId: '.addexpense' },
                { title: 'Favorit', rowId: '.favorite' }
            ]
        },
        {
            title: 'Laporan & Analisis',
            rows: [
                { title: 'Laporan', rowId: '.report' },
                { title: 'Riwayat', rowId: '.history' },
                { title: 'Analisis Pola', rowId: '.pattern' },
                { title: 'Saran AI', rowId: '.advice' }
            ]
        },
        {
            title: 'Pengaturan',
            rows: [
                { title: 'Daftar Akun', rowId: '.accountlist' },
                { title: 'Daftar Kategori', rowId: '.categorylist' },
                { title: 'Bantuan', rowId: '.help' }
            ]
        }
    ]

    return { menuText, sections }
}

const handleMenu = async (WaziumBot, from) => {
    const { menuText, sections } = getMainMenu()
    await WaziumBot.sendButtonListMessage(
        from,
        menuText,
        '',
        'Menu Bot Keuangan',
        'Pilih',
        sections
    )
    return true
}

module.exports = {
    handleMenu
}
