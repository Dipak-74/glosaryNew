const express = require("express");
const router = express.Router();
const orderCtrl = require("../controllers/orderController");
const Order = require("../models/Order");
const { generateOrderReport, generateSalesReport } = require("../utils/generatePdf");

router.post("/create", orderCtrl.createOrder);
router.get("/", orderCtrl.getOrders);
router.get("/:id", orderCtrl.getOrderById);
router.get("/:id/items", orderCtrl.getOrderItems);

// Get sales data for Excel export
router.get("/sales-data", (req, res) => {
  Order.getAll((err, orders) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: "Database error" });
    }
    
    // Process orders to group by date and calculate daily totals
    const salesData = {};
    
    orders.forEach(order => {
      const date = new Date(order.created_at).toDateString();
      if (!salesData[date]) {
        salesData[date] = {
          date: order.created_at,
          daily_total: 0
        };
      }
      salesData[date].daily_total += parseFloat(order.total);
    });
    
    // Convert to array
    const result = Object.values(salesData);
    
    res.json(result);
  });
});

// PDF report routes
router.get("/report", (req, res) => {
  Order.getAll((err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: "Database error" });
    }
    generateOrderReport(results, res);
  });
});

router.get("/sales-report", (req, res) => {
  Order.getAll((err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: "Database error" });
    }
    generateSalesReport(results, res);
  });
});

module.exports = router;