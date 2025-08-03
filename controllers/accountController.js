// Controller akun
const { db, initDB } = require('../lib/db')
const { Account } = require('../models')

module.exports = {
  async createAccount(userId, data) {
    await initDB()
    if (!db.data.users) db.data.users = {}
    if (!db.data.users[userId]) throw new Error('User tidak ditemukan')
    if (!db.data.users[userId].accounts) db.data.users[userId].accounts = []
    db.data.users[userId].accounts.push(data)
    await db.write()
  },
  async listAccounts(userId) {
    await initDB()
    if (!db.data.users) db.data.users = {}
    if (!db.data.users[userId]) return []
    if (!db.data.users[userId].accounts) db.data.users[userId].accounts = []
    return db.data.users[userId].accounts
  },
  async deleteAccount(userId, accountId) {
    await initDB()
    if (!db.data.users) db.data.users = {}
    if (!db.data.users[userId]) return
    if (!db.data.users[userId].accounts) db.data.users[userId].accounts = []
    db.data.users[userId].accounts = db.data.users[userId].accounts.filter(a => a.id !== accountId)
    await db.write()
  },
  // dst.
};
