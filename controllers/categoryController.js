// Controller kategori
const { db, initDB } = require('../lib/db')
const { Category } = require('../models')

module.exports = {
  async createCategory(userId, data) {
    await initDB()
    if (!db.data.users) db.data.users = {}
    if (!db.data.users[userId]) throw new Error('User tidak ditemukan')
    if (!db.data.users[userId].categories) db.data.users[userId].categories = []
    db.data.users[userId].categories.push(data)
    await db.write()
  },
  async listCategories(userId) {
    await initDB()
    if (!db.data.users) db.data.users = {}
    if (!db.data.users[userId]) return []
    if (!db.data.users[userId].categories) db.data.users[userId].categories = []
    return db.data.users[userId].categories
  },
  async deleteCategory(userId, categoryId) {
    await initDB()
    if (!db.data.users) db.data.users = {}
    if (!db.data.users[userId]) return
    if (!db.data.users[userId].categories) db.data.users[userId].categories = []
    db.data.users[userId].categories = db.data.users[userId].categories.filter(c => c.id !== categoryId)
    await db.write()
  },
};
