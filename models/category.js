// Model data kategori
class Category {
  constructor({ id, name, type }) {
    this.id = id;
    this.name = name;
    this.type = type; // 'income' atau 'expense'
  }
}

module.exports = Category;
