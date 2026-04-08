-- =====================================================
-- AI & ML TABLES EXTENSION
-- Add these tables to your existing smart_grocery database
-- =====================================================

USE smart_grocery;

-- =====================================================
-- CUSTOMER MANAGEMENT
-- =====================================================

-- Customer Profiles for Analytics
CREATE TABLE IF NOT EXISTS customers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(50),
  segment VARCHAR(50) DEFAULT 'New', -- 'VIP', 'Regular', 'Occasional', 'New', 'At Risk'
  lifetime_value DECIMAL(12,2) DEFAULT 0,
  total_orders INT DEFAULT 0,
  last_purchase_date DATE,
  avg_order_value DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_customer_segment (segment),
  INDEX idx_customer_lifetime_value (lifetime_value)
);

-- =====================================================
-- SALES & DEMAND TRACKING
-- =====================================================

-- Sales History for Time Series Analysis
CREATE TABLE IF NOT EXISTS sales_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  customer_id INT,
  order_id INT,
  quantity_sold INT NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  sale_date DATE NOT NULL,
  day_of_week TINYINT, -- 0=Sunday, 6=Saturday
  is_weekend BOOLEAN,
  is_holiday BOOLEAN DEFAULT FALSE,
  month_of_year TINYINT,
  week_of_year TINYINT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE SET NULL,
  INDEX idx_sales_date (sale_date),
  INDEX idx_product_date (product_id, sale_date),
  INDEX idx_sales_day_of_week (day_of_week),
  INDEX idx_sales_month (month_of_year)
);

-- Demand Forecasts
CREATE TABLE IF NOT EXISTS demand_forecasts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  forecast_date DATE NOT NULL,
  predicted_demand INT NOT NULL,
  confidence_lower INT,
  confidence_upper INT,
  model_version VARCHAR(20) DEFAULT 'v1.0',
  accuracy_score DECIMAL(5,4),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  INDEX idx_forecast_date (forecast_date),
  INDEX idx_product_forecast_date (product_id, forecast_date),
  UNIQUE KEY unique_product_forecast (product_id, forecast_date)
);

-- =====================================================
-- PRICING INTELLIGENCE
-- =====================================================

-- Dynamic Pricing History
CREATE TABLE IF NOT EXISTS pricing_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  old_price DECIMAL(10,2) NOT NULL,
  new_price DECIMAL(10,2) NOT NULL,
  price_change_reason VARCHAR(255), -- 'demand_surge', 'expiry_risk', 'competitor', 'seasonal', 'inventory_level'
  ai_recommended BOOLEAN DEFAULT TRUE,
  applied BOOLEAN DEFAULT FALSE,
  expected_revenue_impact DECIMAL(10,2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  INDEX idx_pricing_product (product_id),
  INDEX idx_pricing_date (created_at)
);

-- Competitor Price Tracking
CREATE TABLE IF NOT EXISTS competitor_prices (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  competitor_name VARCHAR(100) NOT NULL,
  competitor_price DECIMAL(10,2) NOT NULL,
  price_difference DECIMAL(10,2),
  price_difference_percent DECIMAL(5,2),
  recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  INDEX idx_competitor_product (product_id, competitor_name)
);

-- =====================================================
-- RECOMMENDATION ENGINE
-- =====================================================

-- Product Associations for Recommendations (Market Basket Analysis)
CREATE TABLE IF NOT EXISTS product_associations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_a_id INT NOT NULL,
  product_b_id INT NOT NULL,
  support_score DECIMAL(5,4) NOT NULL, -- Association rule support
  confidence_score DECIMAL(5,4) NOT NULL, -- Association rule confidence
  lift_score DECIMAL(5,2) NOT NULL,
  combined_frequency INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (product_a_id) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (product_b_id) REFERENCES products(id) ON DELETE CASCADE,
  UNIQUE KEY unique_association (product_a_id, product_b_id),
  INDEX idx_association_lift (lift_score DESC)
);

-- Personalized Recommendations Cache
CREATE TABLE IF NOT EXISTS customer_recommendations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  product_id INT NOT NULL,
  recommendation_type VARCHAR(50), -- 'frequently_bought', 'similar_customers', 'trending', 'personalized'
  confidence_score DECIMAL(5,4),
  reason TEXT,
  clicked BOOLEAN DEFAULT FALSE,
  purchased BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  INDEX idx_recommendations_customer (customer_id),
  INDEX idx_recommendations_expires (expires_at)
);

-- =====================================================
-- EXPIRY & WASTE MANAGEMENT
-- =====================================================

-- Expiry Risk Predictions
CREATE TABLE IF NOT EXISTS expiry_predictions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  current_stock INT NOT NULL,
  days_until_expiry INT NOT NULL,
  risk_score DECIMAL(5,2) NOT NULL, -- 0-100
  risk_level ENUM('low', 'medium', 'high', 'critical') NOT NULL,
  recommended_discount DECIMAL(5,2), -- Suggested discount percentage
  predicted_waste_units INT,
  predicted_waste_value DECIMAL(10,2),
  action_taken VARCHAR(100), -- 'discount_applied', 'promotion_created', 'donation', 'none'
  model_version VARCHAR(20) DEFAULT 'v1.0',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  INDEX idx_expiry_risk (risk_level),
  INDEX idx_expiry_product (product_id),
  INDEX idx_expiry_date (days_until_expiry)
);

-- Waste Log
CREATE TABLE IF NOT EXISTS waste_log (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  quantity_wasted INT NOT NULL,
  waste_value DECIMAL(10,2) NOT NULL,
  waste_reason VARCHAR(100), -- 'expired', 'damaged', 'spoiled'
  predicted_by_ai BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- =====================================================
-- INVENTORY OPTIMIZATION
-- =====================================================

-- Inventory Optimization Suggestions
CREATE TABLE IF NOT EXISTS inventory_suggestions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  current_stock INT NOT NULL,
  suggested_reorder_quantity INT NOT NULL,
  suggested_reorder_date DATE,
  reorder_point INT, -- Stock level that triggers reorder
  optimal_stock_level INT,
  stockout_risk_score DECIMAL(5,2), -- 0-100 probability
  overstock_cost DECIMAL(10,2),
  carrying_cost DECIMAL(10,2),
  reasoning TEXT,
  status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'approved', 'rejected', 'implemented'
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  INDEX idx_suggestions_status (status),
  INDEX idx_suggestions_product (product_id)
);

-- Stock Alerts
CREATE TABLE IF NOT EXISTS stock_alerts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  alert_type ENUM('low_stock', 'out_of_stock', 'overstock', 'reorder_needed') NOT NULL,
  severity ENUM('info', 'warning', 'critical') DEFAULT 'warning',
  message TEXT,
  acknowledged BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  INDEX idx_alerts_type (alert_type),
  INDEX idx_alerts_acknowledged (acknowledged)
);

-- =====================================================
-- CUSTOMER ANALYTICS
-- =====================================================

-- Customer Purchase Patterns
CREATE TABLE IF NOT EXISTS customer_purchases (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  purchase_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  INDEX idx_purchases_customer (customer_id),
  INDEX idx_purchases_date (purchase_date)
);

-- Customer RFM Scores (Recency, Frequency, Monetary)
CREATE TABLE IF NOT EXISTS customer_rfm (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  recency_days INT NOT NULL, -- Days since last purchase
  frequency_score INT NOT NULL, -- Number of purchases
  monetary_value DECIMAL(12,2) NOT NULL, -- Total spent
  rfm_score VARCHAR(10) NOT NULL, -- Combined score like '555', '441', etc.
  segment VARCHAR(50) NOT NULL, -- 'Champions', 'Loyal', 'Potential', 'At Risk', 'Lost'
  calculated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
  INDEX idx_rfm_segment (segment),
  INDEX idx_rfm_score (rfm_score)
);

-- Customer Churn Predictions
CREATE TABLE IF NOT EXISTS churn_predictions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  churn_probability DECIMAL(5,4) NOT NULL, -- 0-1
  risk_level ENUM('low', 'medium', 'high') NOT NULL,
  factors JSON, -- Key factors contributing to prediction
  recommended_action TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
  INDEX idx_churn_risk (risk_level)
);

-- =====================================================
-- AI CHATBOT
-- =====================================================

-- Chatbot Conversations
CREATE TABLE IF NOT EXISTS chatbot_conversations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  session_id VARCHAR(100) NOT NULL,
  customer_id INT,
  user_message TEXT NOT NULL,
  bot_response TEXT NOT NULL,
  intent_detected VARCHAR(50),
  entities_extracted JSON,
  confidence_score DECIMAL(5,4),
  response_time_ms INT,
  feedback_rating TINYINT, -- 1-5 rating
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL,
  INDEX idx_session (session_id),
  INDEX idx_conversation_date (created_at)
);

-- Chatbot Knowledge Base
CREATE TABLE IF NOT EXISTS chatbot_knowledge (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category VARCHAR(50) NOT NULL, -- 'product', 'policy', 'faq', 'promotion'
  question_pattern VARCHAR(500) NOT NULL,
  answer TEXT NOT NULL,
  keywords JSON,
  usage_count INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_knowledge_category (category),
  INDEX idx_knowledge_active (is_active)
);

-- =====================================================
-- MODEL MANAGEMENT
-- =====================================================

-- Model Performance Tracking
CREATE TABLE IF NOT EXISTS model_metrics (
  id INT AUTO_INCREMENT PRIMARY KEY,
  model_name VARCHAR(50) NOT NULL,
  model_version VARCHAR(20) NOT NULL,
  metric_name VARCHAR(50) NOT NULL, -- 'mae', 'rmse', 'accuracy', 'precision', 'recall', 'f1'
  metric_value DECIMAL(10,4) NOT NULL,
  training_data_size INT,
  validation_data_size INT,
  hyperparameters JSON,
  evaluated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_model_name_version (model_name, model_version),
  INDEX idx_metric_date (evaluated_at)
);

-- Model Deployment History
CREATE TABLE IF NOT EXISTS model_deployments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  model_name VARCHAR(50) NOT NULL,
  model_version VARCHAR(20) NOT NULL,
  deployment_status ENUM('staging', 'production', 'rolled_back') NOT NULL,
  deployed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deployed_by VARCHAR(100),
  rollback_reason TEXT,
  performance_baseline DECIMAL(10,4),
  INDEX idx_deployment_model (model_name, model_version)
);

-- =====================================================
-- VIEWS FOR AI DASHBOARD
-- =====================================================

-- AI Insights Dashboard View
CREATE VIEW ai_dashboard_summary AS
SELECT 
  (SELECT COUNT(*) FROM demand_forecasts WHERE forecast_date >= CURDATE()) as active_forecasts,
  (SELECT COUNT(*) FROM pricing_history WHERE created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)) as price_changes_24h,
  (SELECT COUNT(*) FROM expiry_predictions WHERE risk_level IN ('high', 'critical')) as critical_expiry_risks,
  (SELECT COUNT(*) FROM inventory_suggestions WHERE status = 'pending') as pending_inventory_actions,
  (SELECT COUNT(*) FROM stock_alerts WHERE acknowledged = FALSE) as unacknowledged_alerts,
  (SELECT COUNT(*) FROM churn_predictions WHERE risk_level = 'high') as high_churn_risk_customers,
  (SELECT AVG(metric_value) FROM model_metrics WHERE metric_name = 'accuracy' AND evaluated_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)) as avg_model_accuracy;

-- Product Performance with AI Insights
CREATE VIEW product_ai_insights AS
SELECT 
  p.id,
  p.name,
  p.category,
  p.stock,
  p.price,
  p.expiry_date,
  df.predicted_demand,
  df.confidence_lower,
  df.confidence_upper,
  ep.risk_score as expiry_risk,
  ep.risk_level as expiry_risk_level,
  ep.recommended_discount,
  inv.suggested_reorder_quantity,
  inv.stockout_risk_score,
  (SELECT COUNT(*) FROM product_associations WHERE product_a_id = p.id OR product_b_id = p.id) as association_count
FROM products p
LEFT JOIN demand_forecasts df ON p.id = df.product_id AND df.forecast_date = CURDATE()
LEFT JOIN expiry_predictions ep ON p.id = ep.product_id
LEFT JOIN inventory_suggestions inv ON p.id = inv.product_id AND inv.status = 'pending';

-- Customer 360 View
CREATE VIEW customer_360 AS
SELECT 
  c.id,
  c.name,
  c.email,
  c.segment,
  c.lifetime_value,
  c.total_orders,
  c.last_purchase_date,
  rfm.rfm_score,
  rfm.segment as rfm_segment,
  cp.churn_probability,
  cp.risk_level as churn_risk,
  DATEDIFF(CURDATE(), c.last_purchase_date) as days_since_last_purchase
FROM customers c
LEFT JOIN customer_rfm rfm ON c.id = rfm.customer_id
LEFT JOIN churn_predictions cp ON c.id = cp.customer_id;

-- =====================================================
-- STORED PROCEDURES FOR AI OPERATIONS
-- =====================================================

DELIMITER //

-- Procedure to update customer RFM scores
CREATE PROCEDURE CalculateRFMScores()
BEGIN
  INSERT INTO customer_rfm (customer_id, recency_days, frequency_score, monetary_value, rfm_score, segment)
  SELECT 
    c.id,
    DATEDIFF(CURDATE(), MAX(cp.purchase_date)) as recency_days,
    COUNT(DISTINCT cp.order_id) as frequency_score,
    SUM(cp.quantity * cp.unit_price) as monetary_value,
    CONCAT(
      CASE WHEN DATEDIFF(CURDATE(), MAX(cp.purchase_date)) <= 30 THEN '5'
           WHEN DATEDIFF(CURDATE(), MAX(cp.purchase_date)) <= 60 THEN '4'
           WHEN DATEDIFF(CURDATE(), MAX(cp.purchase_date)) <= 90 THEN '3'
           WHEN DATEDIFF(CURDATE(), MAX(cp.purchase_date)) <= 180 THEN '2'
           ELSE '1' END,
      CASE WHEN COUNT(DISTINCT cp.order_id) >= 10 THEN '5'
           WHEN COUNT(DISTINCT cp.order_id) >= 7 THEN '4'
           WHEN COUNT(DISTINCT cp.order_id) >= 4 THEN '3'
           WHEN COUNT(DISTINCT cp.order_id) >= 2 THEN '2'
           ELSE '1' END,
      CASE WHEN SUM(cp.quantity * cp.unit_price) >= 500 THEN '5'
           WHEN SUM(cp.quantity * cp.unit_price) >= 300 THEN '4'
           WHEN SUM(cp.quantity * cp.unit_price) >= 150 THEN '3'
           WHEN SUM(cp.quantity * cp.unit_price) >= 50 THEN '2'
           ELSE '1' END
    ) as rfm_score,
    CASE 
      WHEN DATEDIFF(CURDATE(), MAX(cp.purchase_date)) <= 30 AND COUNT(DISTINCT cp.order_id) >= 10 THEN 'Champions'
      WHEN DATEDIFF(CURDATE(), MAX(cp.purchase_date)) <= 60 AND COUNT(DISTINCT cp.order_id) >= 5 THEN 'Loyal Customers'
      WHEN DATEDIFF(CURDATE(), MAX(cp.purchase_date)) <= 90 AND COUNT(DISTINCT cp.order_id) >= 2 THEN 'Potential Loyalists'
      WHEN DATEDIFF(CURDATE(), MAX(cp.purchase_date)) <= 180 THEN 'At Risk'
      ELSE 'Lost'
    END as segment
  FROM customers c
  LEFT JOIN customer_purchases cp ON c.id = cp.customer_id
  GROUP BY c.id
  ON DUPLICATE KEY UPDATE
    recency_days = VALUES(recency_days),
    frequency_score = VALUES(frequency_score),
    monetary_value = VALUES(monetary_value),
    rfm_score = VALUES(rfm_score),
    segment = VALUES(segment),
    calculated_at = NOW();
END //

-- Procedure to generate sales history from orders
CREATE PROCEDURE SyncSalesHistory()
BEGIN
  INSERT INTO sales_history (product_id, customer_id, order_id, quantity_sold, unit_price, total_amount, sale_date, day_of_week, is_weekend, is_holiday, month_of_year, week_of_year)
  SELECT 
    oi.product_id,
    o.customer_id,
    o.id as order_id,
    oi.quantity as quantity_sold,
    oi.price as unit_price,
    oi.quantity * oi.price as total_amount,
    DATE(o.created_at) as sale_date,
    DAYOFWEEK(DATE(o.created_at)) - 1 as day_of_week,
    DAYOFWEEK(DATE(o.created_at)) IN (1, 7) as is_weekend,
    FALSE as is_holiday,
    MONTH(o.created_at) as month_of_year,
    WEEK(o.created_at) as week_of_year
  FROM orders o
  JOIN order_items oi ON o.id = oi.order_id
  WHERE o.status = 'completed'
  AND NOT EXISTS (
    SELECT 1 FROM sales_history sh 
    WHERE sh.order_id = o.id AND sh.product_id = oi.product_id
  );
END //

DELIMITER ;

-- =====================================================
-- TRIGGERS FOR AI DATA SYNC
-- =====================================================

-- Trigger to update customer stats on new order
DELIMITER //
CREATE TRIGGER after_order_insert 
AFTER INSERT ON orders
FOR EACH ROW
BEGIN
  IF NEW.customer_id IS NOT NULL THEN
    UPDATE customers 
    SET 
      total_orders = total_orders + 1,
      last_purchase_date = DATE(NEW.created_at),
      updated_at = NOW()
    WHERE id = NEW.customer_id;
  END IF;
END //
DELIMITER ;

-- Trigger to sync order items to customer purchases
DELIMITER //
CREATE TRIGGER after_order_item_insert 
AFTER INSERT ON order_items
FOR EACH ROW
BEGIN
  DECLARE v_customer_id INT;
  DECLARE v_order_date TIMESTAMP;
  
  SELECT customer_id, created_at INTO v_customer_id, v_order_date
  FROM orders WHERE id = NEW.order_id;
  
  IF v_customer_id IS NOT NULL THEN
    INSERT INTO customer_purchases (customer_id, order_id, product_id, quantity, unit_price, purchase_date)
    VALUES (v_customer_id, NEW.order_id, NEW.product_id, NEW.quantity, NEW.price, v_order_date);
  END IF;
END //
DELIMITER ;

-- =====================================================
-- SAMPLE DATA FOR TESTING
-- =====================================================

-- Insert sample customers
INSERT INTO customers (name, email, phone, segment) VALUES
('John Smith', 'john.smith@email.com', '555-0101', 'VIP'),
('Sarah Johnson', 'sarah.j@email.com', '555-0102', 'Regular'),
('Michael Brown', 'mbrown@email.com', '555-0103', 'Regular'),
('Emily Davis', 'emily.davis@email.com', '555-0104', 'Occasional'),
('David Wilson', 'd.wilson@email.com', '555-0105', 'New');

-- Insert sample chatbot knowledge base
INSERT INTO chatbot_knowledge (category, question_pattern, answer, keywords) VALUES
('faq', 'What are your store hours?', 'Our store is open Monday-Saturday 8AM-10PM and Sunday 9AM-8PM.', '["hours", "open", "time"]'),
('faq', 'Do you offer delivery?', 'Yes! We offer same-day delivery for orders placed before 2PM. Delivery fee is $5.99 or free for orders over $50.', '["delivery", "shipping", "deliver"]'),
('policy', 'What is your return policy?', 'You can return unopened items within 30 days with receipt. Perishable items must be returned within 24 hours.', '["return", "refund", "exchange"]'),
('product', 'How do I check product availability?', 'You can search for products on our website or ask me! I can check stock levels for any item.', '["stock", "available", "availability"]'),
('promotion', 'Do you have any current promotions?', 'Check our Deals section for weekly specials! We also offer 10% off for first-time customers.', '["discount", "sale", "promotion", "deal"]');