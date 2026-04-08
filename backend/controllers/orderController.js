const Order = require("../models/Order");
const OrderItem = require("../models/OrderItem");
const Product = require("../models/Product");

exports.createOrder = async (req, res) => {
  const { customer_name, items } = req.body;

  let totalAmount = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const order = {
    customer_name: customer_name,
    total: totalAmount
  };

  try {
    const result = await Order.create(order);
    let orderId = result.insertId;

    // Process each item in the order
    for (const item of items) {
      // Add order item
      const orderItem = {
        order_id: orderId,
        product_id: item.id,
        quantity: item.quantity,
        price: item.price
      };

      try {
        await OrderItem.create(orderItem);
      } catch (err) {
        console.error("Error creating order item:", err);
      }

      // Update product stock
      try {
        await Product.updateStock(item.id, -item.quantity);
      } catch (err) {
        console.error("Error updating product stock:", err);
      }
    }

    res.json({ message: "Order placed", orderId: orderId });
  } catch (err) {
    console.error("Database error in createOrder:", err);
    return res.status(500).json({ error: "Database error: " + err.message });
  }
};

exports.getOrders = async (req, res) => {
  try {
    const results = await Order.getAll();
    res.json(results);
  } catch (err) {
    console.error("Database error in getOrders:", err);
    return res.status(500).json({ error: "Database error: " + err.message });
  }
};

exports.getOrderById = async (req, res) => {
  const { id } = req.params;
  
  try {
    const order = await Order.getById(id);
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }
    res.json(order);
  } catch (err) {
    console.error("Database error in getOrderById:", err);
    return res.status(500).json({ error: "Database error: " + err.message });
  }
};

exports.getOrderItems = async (req, res) => {
  const orderId = req.params.id;
  
  try {
    const results = await OrderItem.getByOrderId(orderId);
    res.json(results);
  } catch (err) {
    console.error("Database error in getOrderItems:", err);
    return res.status(500).json({ error: "Database error: " + err.message });
  }
};