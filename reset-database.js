const mysql = require("mysql2/promise");

async function resetDatabase() {
  let connection;
  try {
    // Connect to MySQL server
    connection = await mysql.createConnection({
      host: "127.0.0.1",
      port: 3307,
      user: "root",
      password: ""
    });
    
    console.log("Connected to MySQL server!");
    
    // Drop the database if it exists
    try {
      await connection.execute("DROP DATABASE IF EXISTS smart_grocery");
      console.log("Existing 'smart_grocery' database dropped.");
    } catch (dropErr) {
      console.log("No existing database to drop or drop failed:", dropErr.message);
    }
    
    // Create the database
    await connection.execute("CREATE DATABASE smart_grocery");
    console.log("Database 'smart_grocery' created.");
    
    // Connect to the new database
    await connection.end();
    
    connection = await mysql.createConnection({
      host: "127.0.0.1",
      port: 3307,
      user: "root",
      password: "",
      database: "smart_grocery"
    });
    
    console.log("Connected to 'smart_grocery' database!");
    
    // Create products table
    await connection.execute(`
      CREATE TABLE products (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        category VARCHAR(100),
        size VARCHAR(50),
        stock INT NOT NULL DEFAULT 0,
        expiry_date DATE,
        qr_code TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log("Products table created.");
    
    // Create orders table
    await connection.execute(`
      CREATE TABLE orders (
        id INT AUTO_INCREMENT PRIMARY KEY,
        customer_name VARCHAR(255) NOT NULL,
        total DECIMAL(10,2) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log("Orders table created.");
    
    // Create order_items table
    await connection.execute(`
      CREATE TABLE order_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        order_id INT NOT NULL,
        product_id INT NOT NULL,
        quantity INT NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
      )
    `);
    console.log("Order items table created.");
    
    // Add some sample data
    await connection.execute(`
      INSERT INTO products (name, price, category, size, stock, expiry_date) VALUES 
      ('Apple', 1.50, 'Fruits', 'Medium', 100, '2025-12-31'),
      ('Banana', 0.75, 'Fruits', 'Medium', 50, '2025-12-25'),
      ('Milk', 3.25, 'Dairy', '1L', 20, '2025-12-20')
    `);
    console.log("Sample products added.");
    
    await connection.end();
    console.log("Database reset complete!");
  } catch (error) {
    console.error("Database reset failed:", error.message);
    if (connection) {
      await connection.end().catch(() => {});
    }
  }
}

resetDatabase();