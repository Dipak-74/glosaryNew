const mysql = require("mysql2/promise");

async function testConnection() {
  let connection;
  try {
    // First, connect without specifying a database to create it
    connection = await mysql.createConnection({
      host: "127.0.0.1",
      port: 3307,
      user: "root",
      password: ""
    });
    
    console.log("Connected to MySQL server!");
    
    // Create the database if it doesn't exist
    await connection.execute("CREATE DATABASE IF NOT EXISTS smart_grocery");
    console.log("Database 'smart_grocery' created or already exists.");
    
    // Now connect to the specific database
    await connection.end();
    
    connection = await mysql.createConnection({
      host: "127.0.0.1",
      port: 3307,
      user: "root",
      password: "",
      database: "smart_grocery"
    });
    
    console.log("Successfully connected to MySQL database 'smart_grocery'!");
    
    // Test a simple query
    const [rows] = await connection.execute("SELECT 1 as test");
    console.log("Test query result:", rows);
    
    // Create tables if they don't exist
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS products (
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
    console.log("Products table ready.");
    
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS orders (
        id INT AUTO_INCREMENT PRIMARY KEY,
        customer_name VARCHAR(255) NOT NULL,
        total DECIMAL(10,2) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log("Orders table ready.");
    
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS order_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        order_id INT NOT NULL,
        product_id INT NOT NULL,
        quantity INT NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
      )
    `);
    console.log("Order items table ready.");
    
    await connection.end();
    console.log("Connection closed.");
  } catch (error) {
    console.error("Database setup failed:", error.message);
    if (connection) {
      await connection.end().catch(() => {});
    }
  }
}

testConnection();