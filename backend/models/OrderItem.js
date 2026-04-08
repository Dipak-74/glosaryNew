class OrderItem {
  constructor(id, order_id, product_id, quantity, price) {
    this.id = id;
    this.order_id = order_id;
    this.product_id = product_id;
    this.quantity = quantity;
    this.price = price;
  }

  static async getByOrderId(order_id) {
    const db = require("../config/db");
    const [rows] = await db.execute(
      "SELECT * FROM order_items WHERE order_id = ?",
      [order_id]
    );
    return rows;
  }

  static async create(orderItem) {
    const db = require("../config/db");
    const { order_id, product_id, quantity, price } = orderItem;
    const [result] = await db.execute(
      "INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)",
      [order_id, product_id, quantity, price]
    );
    return result;
  }
}

module.exports = OrderItem;