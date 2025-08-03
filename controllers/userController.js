// Controller user
const { db, initDB } = require('../lib/db')
const User = require('../models/user')

module.exports = {
  async createUser({ id, name }) {
    await initDB()
    if (!db.data.users) db.data.users = {}
    if (db.data.users[id]) throw new Error('User sudah terdaftar')
    db.data.users[id] = new User({ id, name })
    await db.write()
    return db.data.users[id]
  },
  async getUserById(id) {
    await initDB()
    if (!db.data.users) db.data.users = {}
    return db.data.users[id] || null
  },
  async listUsers() {
    await initDB()
    if (!db.data.users) db.data.users = {}
    return Object.values(db.data.users)
  }
}
