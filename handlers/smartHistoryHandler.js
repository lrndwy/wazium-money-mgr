const { transaction: transactionController, category: categoryController, account: accountController } = require('../controllers')
const { formatCurrency } = require('../utils')

const handleSmartHistory = async (WaziumBot, command, text, from, userId) => {
    switch (command) {
        case 'history':
        case 'riwayat': {
            const sections = [
                {
                    title: 'Menu Riwayat',
                    rows: [
                        { title: 'Riwayat Terakhir', rowId: '.lasthistory' },
                        { title: 'Riwayat per Kategori', rowId: '.cathistory' },
                        { title: 'Riwayat per Akun', rowId: '.acchistory' },
                        { title: 'Analisis Pola', rowId: '.pattern' }
                    ]
                }
            ]
            await WaziumBot.sendButtonListMessage(
                from,
                'Pilih menu riwayat:',
                '',
                'Menu Riwayat',
                'Pilih',
                sections
            )
            return true
        }

        case 'lasthistory': {
            const transactions = await transactionController.listTransactions(userId)
            const lastTransactions = transactions.slice(-5).reverse()
            let msg = '*5 Transaksi Terakhir:*\n\n'
            if (!lastTransactions.length) {
                msg += 'Belum ada transaksi.'
            } else {
                for (const t of lastTransactions) {
                    const category = await categoryController.getCategory(userId, t.categoryId)
                    const account = await accountController.getAccount(userId, t.accountId)
                    msg += `📅 ${new Date(t.date).toLocaleDateString('id-ID')}\n`
                    msg += `${t.type === 'income' ? '💚 Pemasukan' : '❤️ Pengeluaran'}\n`
                    msg += `💰 ${formatCurrency(t.amount)}\n`
                    msg += `📂 ${category ? category.name : t.categoryId}\n`
                    msg += `🏦 ${account ? account.name : t.accountId}\n`
                    msg += `📝 ${t.note || '-'}\n\n`
                }
            }
            await WaziumBot.sendText(from, msg)
            return true
        }

        case 'cathistory': {
            const categories = await categoryController.listCategories(userId)
            if (!categories.length) {
                await WaziumBot.sendText(from, 'Belum ada kategori.')
                return true
            }
            const section = [{
                title: 'Pilih Kategori',
                rows: categories.map(c => ({
                    title: `${c.name} (${c.type === 'income' ? 'Pemasukan' : 'Pengeluaran'})`,
                    rowId: `cathistory_${c.id}`
                }))
            }]
            await WaziumBot.sendButtonListMessage(
                from,
                'Pilih kategori untuk melihat riwayat:',
                '',
                'Riwayat per Kategori',
                'Pilih',
                section
            )
            return true
        }

        case 'acchistory': {
            const accounts = await accountController.listAccounts(userId)
            if (!accounts.length) {
                await WaziumBot.sendText(from, 'Belum ada akun.')
                return true
            }
            const section = [{
                title: 'Pilih Akun',
                rows: accounts.map(a => ({
                    title: `${a.name} (${formatCurrency(a.balance)})`,
                    rowId: `acchistory_${a.id}`
                }))
            }]
            await WaziumBot.sendButtonListMessage(
                from,
                'Pilih akun untuk melihat riwayat:',
                '',
                'Riwayat per Akun',
                'Pilih',
                section
            )
            return true
        }

        case 'pattern': {
            const transactions = await transactionController.listTransactions(userId)
            if (!transactions.length) {
                await WaziumBot.sendText(from, 'Belum ada transaksi untuk dianalisis.')
                return true
            }

            // Analyze patterns
            const patterns = await analyzePatterns(transactions, userId)
            let msg = '*Analisis Pola Transaksi:*\n\n'

            // Frequent transactions
            if (patterns.frequent.length) {
                msg += '🔄 *Transaksi Rutin:*\n'
                patterns.frequent.forEach((p, i) => {
                    msg += `${i + 1}. ${p.category} di ${p.account}\n`
                    msg += `   💰 Rata-rata: ${formatCurrency(p.avgAmount)}\n`
                    msg += `   📅 Frekuensi: ${p.frequency}\n\n`
                })
            }

            // Time-based patterns
            if (patterns.timePatterns.length) {
                msg += '⏰ *Pola Waktu:*\n'
                patterns.timePatterns.forEach((p, i) => {
                    msg += `${i + 1}. ${p.description}\n`
                })
                msg += '\n'
            }

            // Category insights
            if (patterns.categoryInsights.length) {
                msg += '📊 *Insight Kategori:*\n'
                patterns.categoryInsights.forEach((p, i) => {
                    msg += `${i + 1}. ${p}\n`
                })
            }

            await WaziumBot.sendText(from, msg)
            return true
        }
    }

    if (command && command.startsWith('cathistory_')) {
        const categoryId = command.replace('cathistory_', '')
        const transactions = await transactionController.listTransactions(userId)
        const category = await categoryController.getCategory(userId, categoryId)

        if (!category) {
            await WaziumBot.sendText(from, 'Kategori tidak ditemukan.')
            return true
        }

        const categoryTransactions = transactions
            .filter(t => t.categoryId === categoryId)
            .slice(-10)
            .reverse()

        let msg = `*Riwayat Kategori ${category.name}:*\n\n`
        if (!categoryTransactions.length) {
            msg += 'Belum ada transaksi untuk kategori ini.'
        } else {
            for (const t of categoryTransactions) {
                const account = await accountController.getAccount(userId, t.accountId)
                msg += `📅 ${new Date(t.date).toLocaleDateString('id-ID')}\n`
                msg += `💰 ${formatCurrency(t.amount)}\n`
                msg += `🏦 ${account ? account.name : t.accountId}\n`
                msg += `📝 ${t.note || '-'}\n\n`
            }
        }

        await WaziumBot.sendText(from, msg)
        return true
    }

    if (command && command.startsWith('acchistory_')) {
        const accountId = command.replace('acchistory_', '')
        const transactions = await transactionController.listTransactions(userId)
        const account = await accountController.getAccount(userId, accountId)

        if (!account) {
            await WaziumBot.sendText(from, 'Akun tidak ditemukan.')
            return true
        }

        const accountTransactions = transactions
            .filter(t => t.accountId === accountId)
            .slice(-10)
            .reverse()

        let msg = `*Riwayat Akun ${account.name}:*\n\n`
        if (!accountTransactions.length) {
            msg += 'Belum ada transaksi untuk akun ini.'
        } else {
            for (const t of accountTransactions) {
                const category = await categoryController.getCategory(userId, t.categoryId)
                msg += `📅 ${new Date(t.date).toLocaleDateString('id-ID')}\n`
                msg += `${t.type === 'income' ? '💚 Pemasukan' : '❤️ Pengeluaran'}\n`
                msg += `💰 ${formatCurrency(t.amount)}\n`
                msg += `📂 ${category ? category.name : t.categoryId}\n`
                msg += `📝 ${t.note || '-'}\n\n`
            }
        }

        await WaziumBot.sendText(from, msg)
        return true
    }

    return false
}

async function analyzePatterns(transactions, userId) {
    const patterns = {
        frequent: [],
        timePatterns: [],
        categoryInsights: []
    }

    // Group transactions by category and account
    const groupedTransactions = {}
    for (const t of transactions) {
        const key = `${t.categoryId}_${t.accountId}`
        if (!groupedTransactions[key]) {
            groupedTransactions[key] = []
        }
        groupedTransactions[key].push(t)
    }

    // Analyze frequent transactions
    for (const key in groupedTransactions) {
        const group = groupedTransactions[key]
        if (group.length >= 3) {
            const [categoryId, accountId] = key.split('_')
            const category = await categoryController.getCategory(userId, categoryId)
            const account = await accountController.getAccount(userId, accountId)

            const avgAmount = group.reduce((sum, t) => sum + t.amount, 0) / group.length
            const frequency = analyzeFrequency(group)

            patterns.frequent.push({
                category: category ? category.name : categoryId,
                account: account ? account.name : accountId,
                avgAmount,
                frequency
            })
        }
    }

    // Analyze time patterns
    const timePatterns = analyzeTimePatterns(transactions)
    patterns.timePatterns = timePatterns

    // Generate category insights
    const categoryInsights = await analyzeCategoryInsights(transactions, userId)
    patterns.categoryInsights = categoryInsights

    return patterns
}

function analyzeFrequency(transactions) {
    if (transactions.length < 3) return 'Tidak teratur'

    const dates = transactions.map(t => new Date(t.date))
    const intervals = []
    for (let i = 1; i < dates.length; i++) {
        const diff = dates[i] - dates[i-1]
        intervals.push(diff / (1000 * 60 * 60 * 24)) // Convert to days
    }

    const avgInterval = intervals.reduce((sum, i) => sum + i, 0) / intervals.length
    const stdDev = Math.sqrt(intervals.reduce((sum, i) => sum + Math.pow(i - avgInterval, 2), 0) / intervals.length)

    if (stdDev < 2) {
        if (avgInterval <= 1) return 'Harian'
        if (avgInterval <= 7) return 'Mingguan'
        if (avgInterval <= 31) return 'Bulanan'
        return 'Tahunan'
    }

    return 'Tidak teratur'
}

function analyzeTimePatterns(transactions) {
    const patterns = []
    const dayTransactions = {}
    const hourTransactions = {}

    // Group by day and hour
    transactions.forEach(t => {
        const date = new Date(t.date)
        const day = date.getDay()
        const hour = date.getHours()

        if (!dayTransactions[day]) dayTransactions[day] = []
        if (!hourTransactions[hour]) hourTransactions[hour] = []

        dayTransactions[day].push(t)
        hourTransactions[hour].push(t)
    })

    // Analyze days
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
    const popularDays = Object.entries(dayTransactions)
        .sort((a, b) => b[1].length - a[1].length)
        .slice(0, 2)
        .map(([day, txs]) => ({
            day: days[day],
            count: txs.length
        }))

    if (popularDays.length) {
        patterns.push({
            description: `Transaksi paling sering di hari ${popularDays.map(d => d.day).join(' dan ')}`
        })
    }

    // Analyze hours
    const popularHours = Object.entries(hourTransactions)
        .sort((a, b) => b[1].length - a[1].length)
        .slice(0, 2)
        .map(([hour, txs]) => ({
            hour: parseInt(hour),
            count: txs.length
        }))

    if (popularHours.length) {
        patterns.push({
            description: `Transaksi paling sering pada jam ${popularHours.map(h => `${h.hour}:00`).join(' dan ')}`
        })
    }

    return patterns
}

async function analyzeCategoryInsights(transactions, userId) {
    const insights = []
    const categories = await categoryController.listCategories(userId)
    const categoryMap = {}

    // Group transactions by category
    transactions.forEach(t => {
        if (!categoryMap[t.categoryId]) {
            categoryMap[t.categoryId] = {
                transactions: [],
                totalAmount: 0
            }
        }
        categoryMap[t.categoryId].transactions.push(t)
        categoryMap[t.categoryId].totalAmount += t.amount
    })

    // Generate insights
    for (const categoryId in categoryMap) {
        const category = categories.find(c => c.id === categoryId)
        if (!category) continue

        const data = categoryMap[categoryId]
        const avgAmount = data.totalAmount / data.transactions.length

        if (category.type === 'expense' && data.transactions.length >= 3) {
            if (data.totalAmount > 5000000) {
                insights.push(`💡 Pengeluaran untuk ${category.name} cukup tinggi (${formatCurrency(data.totalAmount)})`)
            }
        }

        if (category.type === 'income' && data.transactions.length >= 3) {
            insights.push(`💡 Rata-rata pemasukan dari ${category.name}: ${formatCurrency(avgAmount)}`)
        }
    }

    return insights
}

module.exports = {
    handleSmartHistory
}
