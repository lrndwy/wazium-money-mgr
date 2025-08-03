// Modul database sederhana (contoh pakai lowdb)
const { Low } = require('lowdb')
const { JSONFile } = require('lowdb/node')
const path = require('path');

const file = path.join(__dirname, '../database/db.json');
const adapter = new JSONFile(file);
const db = new Low(adapter, { users: {} });

async function initDB() {
  await db.read();
  // Tidak perlu inisialisasi data lagi, sudah dihandle oleh konstruktor
  await db.write();
}

module.exports = { db, initDB };
