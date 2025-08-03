// Model data akun
class Account {
  constructor({ id, name, type, balance = 0 }) {
    this.id = id;
    this.name = name;
    this.type = type; // e.g., 'Bank', 'Cash', 'Tabungan'
    this.balance = balance;
  }
}

module.exports = Account;
