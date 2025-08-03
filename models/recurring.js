const { v4: uuidv4 } = require('uuid')
const { readDB, writeDB } = require('../lib/db')

class RecurringTransaction {
    constructor() {
        this.dbPath = 'database/recurring.json'
    }

    async listRecurring(userId) {
        const db = await readDB(this.dbPath)
        return db[userId] || []
    }

    async createRecurring(userId, data) {
        const db = await readDB(this.dbPath)
        if (!db[userId]) db[userId] = []

        const recurring = {
            id: data.id || uuidv4(),
            type: data.type,
            amount: data.amount,
            categoryId: data.categoryId,
            accountId: data.accountId,
            note: data.note || '',
            frequency: data.frequency,
            startDate: data.startDate,
            endDate: data.endDate || null,
            lastExecuted: data.lastExecuted || null,
            isActive: true
        }

        db[userId].push(recurring)
        await writeDB(this.dbPath, db)
        return recurring
    }

    async updateRecurring(userId, recurringId, data) {
        const db = await readDB(this.dbPath)
        if (!db[userId]) return null

        const index = db[userId].findIndex(r => r.id === recurringId)
        if (index === -1) return null

        db[userId][index] = { ...db[userId][index], ...data }
        await writeDB(this.dbPath, db)
        return db[userId][index]
    }

    async deleteRecurring(userId, recurringId) {
        const db = await readDB(this.dbPath)
        if (!db[userId]) return false

        const index = db[userId].findIndex(r => r.id === recurringId)
        if (index === -1) return false

        db[userId].splice(index, 1)
        await writeDB(this.dbPath, db)
        return true
    }

    async toggleRecurring(userId, recurringId) {
        const db = await readDB(this.dbPath)
        if (!db[userId]) return null

        const index = db[userId].findIndex(r => r.id === recurringId)
        if (index === -1) return null

        db[userId][index].isActive = !db[userId][index].isActive
        await writeDB(this.dbPath, db)
        return db[userId][index]
    }
}

module.exports = new RecurringTransaction()
