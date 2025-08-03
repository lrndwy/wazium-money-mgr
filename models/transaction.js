// Model data transaksi
class Transaction {
  constructor({ id, amount, type, categoryId, accountId, date, note }) {
    this.id = id;
    this.amount = amount;
    this.type = type; // 'income' atau 'expense'
    this.categoryId = categoryId;
    this.accountId = accountId;
    this.date = date;
    this.note = note;
  }
}

module.exports = Transaction;
