const Product = require("../models/Product");
const QRCode = require("qrcode");

exports.addProduct = async (req, res) => {
  const { name, price, category, size, stock, expiry_date } = req.body;
  const qrData = `PRODUCT-${name}-${Date.now()}`;

  try {
    const qrCodeString = await QRCode.toDataURL(qrData);
    
    const product = {
      name: name,
      price: price,
      category: category,
      size: size,
      stock: stock,
      expiry_date: expiry_date,
      qr_code: qrCodeString
    };

    try {
      const result = await Product.create(product);
      res.json({ message: "Product added", id: result.insertId });
    } catch (err) {
      console.error("Database error in addProduct:", err);
      return res.status(500).json({ error: "Database error: " + err.message });
    }
  } catch (err) {
    console.error("QR code generation failed:", err);
    res.status(500).json({ error: "QR code generation failed: " + err.message });
  }
};

exports.getProducts = async (req, res) => {
  try {
    const results = await Product.getAll();
    res.json(results);
  } catch (err) {
    console.error("Database error in getProducts:", err);
    return res.status(500).json({ error: "Database error: " + err.message });
  }
};

exports.getProductById = async (req, res) => {
  const { id } = req.params;
  
  try {
    const product = await Product.getById(id);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.json(product);
  } catch (err) {
    console.error("Database error in getProductById:", err);
    return res.status(500).json({ error: "Database error: " + err.message });
  }
};

exports.updateStock = async (req, res) => {
  const { id, quantity } = req.body;

  // Validate inputs
  if (!id || quantity === undefined) {
    return res.status(400).json({ error: "Product ID and quantity are required" });
  }

  // Convert quantity to integer
  const qty = parseInt(quantity);
  if (isNaN(qty)) {
    return res.status(400).json({ error: "Quantity must be a valid number" });
  }

  try {
    await Product.updateStock(id, qty);
    res.json({ message: "Stock updated successfully" });
  } catch (err) {
    console.error("Database error in updateStock:", err);
    return res.status(500).json({ error: "Database error: " + err.message });
  }
};

exports.deleteProduct = async (req, res) => {
  const { id } = req.params;

  try {
    await Product.delete(id);
    res.json({ message: "Product deleted" });
  } catch (err) {
    console.error("Database error in deleteProduct:", err);
    return res.status(500).json({ error: "Database error: " + err.message });
  }
};

exports.updateProduct = async (req, res) => {
  const { id } = req.params;
  const { name, price, category, size, stock, expiry_date } = req.body;

  const productData = { name, price, category, size, stock, expiry_date };

  try {
    await Product.update(id, productData);
    res.json({ message: "Product updated successfully" });
  } catch (err) {
    console.error("Database error in updateProduct:", err);
    return res.status(500).json({ error: "Database error: " + err.message });
  }
};