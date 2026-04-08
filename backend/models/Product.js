class Product {
  constructor(id, name, price, category, size, stock, expiry_date, qr_code, created_at) {
    this.id = id;
    this.name = name;
    this.price = price;
    this.category = category;
    this.size = size;
    this.stock = stock;
    this.expiry_date = expiry_date;
    this.qr_code = qr_code;
    this.created_at = created_at;
  }

  static async getAll() {
    const db = require("../config/db");
    const [rows] = await db.execute("SELECT * FROM products");
    return rows;
  }

  static async getById(id) {
    const db = require("../config/db");
    const [rows] = await db.execute("SELECT * FROM products WHERE id = ?", [id]);
    return rows[0];
  }

  static async create(product) {
    const db = require("../config/db");
    const { name, price, category, size, stock, expiry_date, qr_code } = product;
    const [result] = await db.execute(
      "INSERT INTO products (name, price, category, size, stock, expiry_date, qr_code) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [name, price, category, size, stock, expiry_date, qr_code]
    );
    return result;
  }

  static async updateStock(id, quantity) {
    const db = require("../config/db");
    const [result] = await db.execute(
      "UPDATE products SET stock = stock + ? WHERE id = ?",
      [quantity, id]
    );
    return result;
  }

  static async delete(id) {
    const db = require("../config/db");
    const [result] = await db.execute("DELETE FROM products WHERE id = ?", [id]);
    return result;
  }

  static async update(id, productData) {
    const db = require("../config/db");
    const { name, price, category, size, stock, expiry_date } = productData;
    const [result] = await db.execute(
      "UPDATE products SET name = ?, price = ?, category = ?, size = ?, stock = ?, expiry_date = ? WHERE id = ?",
      [name, price, category, size, stock, expiry_date, id]
    );
    return result;
  }
}

module.exports = Product;