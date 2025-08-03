const { v4: uuidv4 } = require('uuid')
const { readDB, writeDB } = require('../lib/db')

class TransactionTemplate {
    constructor() {
        this.dbPath = 'database/templates.json'
    }

    async listTemplates(userId) {
        const db = await readDB(this.dbPath)
        return db[userId] || []
    }

    async getTemplate(userId, templateId) {
        const db = await readDB(this.dbPath)
        if (!db[userId]) return null
        return db[userId].find(t => t.id === templateId)
    }

    async getTemplateByName(userId, name) {
        const db = await readDB(this.dbPath)
        if (!db[userId]) return null
        return db[userId].find(t => t.name.toLowerCase() === name.toLowerCase())
    }

    async createTemplate(userId, data) {
        const db = await readDB(this.dbPath)
        if (!db[userId]) db[userId] = []

        const template = {
            id: data.id || uuidv4(),
            name: data.name,
            type: data.type,
            amount: data.amount,
            categoryId: data.categoryId,
            accountId: data.accountId,
            note: data.note || '',
            isFavorite: data.isFavorite || false
        }

        db[userId].push(template)
        await writeDB(this.dbPath, db)
        return template
    }

    async updateTemplate(userId, templateId, data) {
        const db = await readDB(this.dbPath)
        if (!db[userId]) return null

        const index = db[userId].findIndex(t => t.id === templateId)
        if (index === -1) return null

        db[userId][index] = { ...db[userId][index], ...data }
        await writeDB(this.dbPath, db)
        return db[userId][index]
    }

    async deleteTemplate(userId, templateId) {
        const db = await readDB(this.dbPath)
        if (!db[userId]) return false

        const index = db[userId].findIndex(t => t.id === templateId)
        if (index === -1) return false

        db[userId].splice(index, 1)
        await writeDB(this.dbPath, db)
        return true
    }

    async toggleFavorite(userId, templateId) {
        const db = await readDB(this.dbPath)
        if (!db[userId]) return null

        const index = db[userId].findIndex(t => t.id === templateId)
        if (index === -1) return null

        db[userId][index].isFavorite = !db[userId][index].isFavorite
        await writeDB(this.dbPath, db)
        return db[userId][index]
    }
}

module.exports = new TransactionTemplate()
