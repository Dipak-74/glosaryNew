class Order {
  constructor(id, customer_name, total, created_at) {
    this.id = id;
    this.customer_name = customer_name;
    this.total = total;
    this.created_at = created_at;
  }

  static async getAll() {
    const db = require("../config/db");
    const [rows] = await db.execute("SELECT * FROM orders");
    return rows;
  }

  static async getById(id) {
    const db = require("../config/db");
    const [rows] = await db.execute("SELECT * FROM orders WHERE id = ?", [id]);
    return rows[0];
  }

  static async create(order) {
    const db = require("../config/db");
    const { customer_name, total } = order;
    const [result] = await db.execute(
      "INSERT INTO orders (customer_name, total) VALUES (?, ?)",
      [customer_name, total]
    );
    return result;
  }

  static async delete(id) {
    const db = require("../config/db");
    const [result] = await db.execute("DELETE FROM orders WHERE id = ?", [id]);
    return result;
  }
}

module.exports = Order;