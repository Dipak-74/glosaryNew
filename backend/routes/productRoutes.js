const express = require("express");
const router = express.Router();
const productCtrl = require("../controllers/productController");
const Product = require("../models/Product");
const { generateProductReport } = require("../utils/generatePdf");

router.get("/", productCtrl.getProducts);
router.get("/:id", productCtrl.getProductById);
router.post("/add", productCtrl.addProduct);
router.put("/update/:id", productCtrl.updateProduct);
router.post("/update-stock", productCtrl.updateStock);
router.delete("/delete/:id", productCtrl.deleteProduct);

// PDF report route
router.get("/report", (req, res) => {
  Product.getAll((err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: "Database error" });
    }
    generateProductReport(results, res);
  });
});

module.exports = router;