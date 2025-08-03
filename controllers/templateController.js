const TransactionTemplate = require('../models/template')
const { transaction: transactionController } = require('./index')

class TemplateController {
    async listTemplates(userId) {
        return await TransactionTemplate.listTemplates(userId)
    }

    async getTemplate(userId, templateId) {
        return await TransactionTemplate.getTemplate(userId, templateId)
    }

    async getTemplateByName(userId, name) {
        return await TransactionTemplate.getTemplateByName(userId, name)
    }

    async createTemplate(userId, data) {
        return await TransactionTemplate.createTemplate(userId, data)
    }

    async updateTemplate(userId, templateId, data) {
        return await TransactionTemplate.updateTemplate(userId, templateId, data)
    }

    async deleteTemplate(userId, templateId) {
        return await TransactionTemplate.deleteTemplate(userId, templateId)
    }

    async toggleFavorite(userId, templateId) {
        return await TransactionTemplate.toggleFavorite(userId, templateId)
    }

    async useTemplate(userId, templateId, overrides = {}) {
        const template = await this.getTemplate(userId, templateId)
        if (!template) return null

        // Create transaction from template with optional overrides
        const transaction = {
            type: overrides.type || template.type,
            amount: overrides.amount || template.amount,
            categoryId: overrides.categoryId || template.categoryId,
            accountId: overrides.accountId || template.accountId,
            note: overrides.note || template.note,
            date: new Date().toISOString()
        }

        return await transactionController.createTransaction(userId, transaction)
    }

    async useTemplateByName(userId, templateName, overrides = {}) {
        const template = await this.getTemplateByName(userId, templateName)
        if (!template) return null
        return await this.useTemplate(userId, template.id, overrides)
    }

    async getFavorites(userId) {
        const templates = await this.listTemplates(userId)
        return templates.filter(t => t.isFavorite)
    }
}

module.exports = new TemplateController()
