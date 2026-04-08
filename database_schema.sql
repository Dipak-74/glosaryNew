
-- =====================================================
-- DATABASE CREATION
-- =====================================================

-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS smart_grocery;
USE smart_grocery;

-- =====================================================
-- TABLES
-- =====================================================

-- Products Table
-- Stores all product information including inventory details
CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  category VARCHAR(100),
  size VARCHAR(50),
  stock INT NOT NULL DEFAULT 0,
  expiry_date DATE,
  qr_code TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Orders Table
-- Stores order header information
CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_name VARCHAR(255) NOT NULL,
  total DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  status ENUM('pending', 'completed', 'cancelled') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Order Items Table
-- Stores individual items within each order
CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- =====================================================
-- INDEXES FOR PERFORMANCE
-- =====================================================

-- Product indexes
CREATE INDEX idx_products_name ON products(name);
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_expiry_date ON products(expiry_date);
CREATE INDEX idx_products_stock ON products(stock);

-- Order indexes
CREATE INDEX idx_orders_created_at ON orders(created_at);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_customer_name ON orders(customer_name);

-- Order items indexes
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_product_id ON order_items(product_id);

-- =====================================================
-- VIEWS FOR COMMON QUERIES
-- =====================================================

-- View for product inventory summary
CREATE VIEW product_inventory AS
SELECT
  id,
  name,
  category,
  stock,
  price,
  expiry_date,
  CASE
    WHEN stock = 0 THEN 'Out of Stock'
    WHEN stock <= 10 THEN 'Low Stock'
    ELSE 'In Stock'
  END as stock_status
FROM products;

-- View for order summary with customer details
CREATE VIEW order_summary AS
SELECT
  o.id,
  o.customer_name,
  o.total,
  o.status,
  o.created_at,
  COUNT(oi.id) as item_count
FROM orders o
LEFT JOIN order_items oi ON o.id = oi.order_id
GROUP BY o.id, o.customer_name, o.total, o.status, o.created_at;

-- =====================================================
-- SAMPLE DATA (OPTIONAL)
-- =====================================================

-- Insert sample products
INSERT INTO products (name, price, category, size, stock, expiry_date) VALUES
('Milk', 3.99, 'Dairy', '1L', 50, '2026-01-15'),
('Bread', 2.49, 'Bakery', '500g', 30, '2025-12-20'),
('Eggs', 4.99, 'Dairy', '12pcs', 25, '2026-01-10'),
('Apples', 1.99, 'Fruits', '1kg', 40, '2025-12-25'),
('Chicken Breast', 8.99, 'Meat', '500g', 15, '2025-12-18');
