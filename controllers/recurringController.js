const RecurringTransaction = require('../models/recurring')
const { transaction: transactionController } = require('./index')

class RecurringController {
    async listRecurring(userId) {
        return await RecurringTransaction.listRecurring(userId)
    }

    async createRecurring(userId, data) {
        return await RecurringTransaction.createRecurring(userId, data)
    }

    async updateRecurring(userId, recurringId, data) {
        return await RecurringTransaction.updateRecurring(userId, recurringId, data)
    }

    async deleteRecurring(userId, recurringId) {
        return await RecurringTransaction.deleteRecurring(userId, recurringId)
    }

    async toggleRecurring(userId, recurringId) {
        return await RecurringTransaction.toggleRecurring(userId, recurringId)
    }

    async executeRecurringTransactions() {
        const db = await RecurringTransaction.listAllRecurring()
        const now = new Date()

        for (const userId in db) {
            const recurrings = db[userId]
            for (const recurring of recurrings) {
                if (!recurring.isActive) continue
                if (recurring.endDate && new Date(recurring.endDate) < now) continue

                const lastExec = recurring.lastExecuted ? new Date(recurring.lastExecuted) : new Date(recurring.startDate)
                let shouldExecute = false

                switch (recurring.frequency) {
                    case 'daily':
                        shouldExecute = this._isDifferentDay(lastExec, now)
                        break
                    case 'weekly':
                        shouldExecute = this._isDifferentWeek(lastExec, now)
                        break
                    case 'monthly':
                        shouldExecute = this._isDifferentMonth(lastExec, now)
                        break
                    case 'yearly':
                        shouldExecute = this._isDifferentYear(lastExec, now)
                        break
                }

                if (shouldExecute) {
                    // Create transaction
                    await transactionController.createTransaction(userId, {
                        type: recurring.type,
                        amount: recurring.amount,
                        categoryId: recurring.categoryId,
                        accountId: recurring.accountId,
                        note: recurring.note,
                        date: now.toISOString()
                    })

                    // Update last executed
                    await RecurringTransaction.updateRecurring(userId, recurring.id, {
                        lastExecuted: now.toISOString()
                    })
                }
            }
        }
    }

    _isDifferentDay(date1, date2) {
        return date1.getDate() !== date2.getDate() ||
               date1.getMonth() !== date2.getMonth() ||
               date1.getFullYear() !== date2.getFullYear()
    }

    _isDifferentWeek(date1, date2) {
        const week1 = this._getWeekNumber(date1)
        const week2 = this._getWeekNumber(date2)
        return week1 !== week2 || date1.getFullYear() !== date2.getFullYear()
    }

    _isDifferentMonth(date1, date2) {
        return date1.getMonth() !== date2.getMonth() ||
               date1.getFullYear() !== date2.getFullYear()
    }

    _isDifferentYear(date1, date2) {
        return date1.getFullYear() !== date2.getFullYear()
    }

    _getWeekNumber(date) {
        const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
        const dayNum = d.getUTCDay() || 7
        d.setUTCDate(d.getUTCDate() + 4 - dayNum)
        const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
        return Math.ceil((((d - yearStart) / 86400000) + 1) / 7)
    }
}

module.exports = new RecurringController()
