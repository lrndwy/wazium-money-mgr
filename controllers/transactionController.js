// Controller transaksi
const { db, initDB } = require('../lib/db')
const { Account, Transaction } = require('../models')

module.exports = {
  async createTransaction(userId, data) {
    await initDB()
    if (!db.data.users) db.data.users = {}
    if (!db.data.users[userId]) throw new Error('User tidak ditemukan')
    if (!db.data.users[userId].transactions) db.data.users[userId].transactions = []
    db.data.users[userId].transactions.push(data)
    // Update saldo akun jika income/expense
    if (!db.data.users[userId].accounts) db.data.users[userId].accounts = []
    const acc = db.data.users[userId].accounts.find(a => a.id === data.accountId)
    if (acc) {
      if (data.type === 'income') acc.balance += data.amount
      else if (data.type === 'expense') acc.balance -= data.amount
    }
    await db.write()
  },
  async listTransactions(userId) {
    await initDB()
    if (!db.data.users) db.data.users = {}
    if (!db.data.users[userId]) return []
    if (!db.data.users[userId].transactions) db.data.users[userId].transactions = []
    return db.data.users[userId].transactions
  },
  // dst.
};
