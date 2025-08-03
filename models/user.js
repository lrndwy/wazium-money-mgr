// Model data user
class User {
  constructor({ id, name }) {
    this.id = id; // nomor WhatsApp
    this.name = name;
    this.transactions = [];
    this.categories = [];
    this.accounts = [];
  }
}

module.exports = User;
