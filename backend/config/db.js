const mysql = require("mysql2");

// Create connection pool for better reliability
const pool = mysql.createPool({
  host: "127.0.0.1",
  port: 3307,
  user: "root",
  password: "",
  database: "smart_grocery",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Get a promise-based connection from the pool
const db = pool.promise();

// Test the connection
db.getConnection()
  .then(connection => {
    console.log("MySQL Connected Successfully");
    connection.release(); // Release the connection back to the pool
  })
  .catch(err => {
    console.error("MySQL Connection Error:", err);
    console.error("Please ensure:");
    console.error("1. XAMPP is installed and running");
    console.error("2. MySQL service is started in XAMPP");
    console.error("3. MySQL is configured to run on port 3307");
    console.error("4. The 'smart_grocery' database exists");
  });

module.exports = db;