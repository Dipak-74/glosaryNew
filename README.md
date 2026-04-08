# Smart Grocery Management System

A full-stack web application for managing grocery products, orders, and sales reporting with QR code generation and modern UI.

## 🚀 Features

### Product Management
- Add, update, and delete products
- Track inventory with stock levels
- Category and size management
- Expiry date tracking
- QR code generation for products

### Order Management
- Create and manage customer orders
- Real-time order processing
- Order history and tracking
- Customer information management

### Sales Reporting
- Comprehensive sales reports
- PDF report generation
- Analytics and insights
- Inventory reports

### User Interface
- Modern, responsive design
- Mobile-friendly interface
- Intuitive navigation
- Real-time updates

## 🛠 Tech Stack

### Backend
- **Node.js** with Express.js
- **MySQL** database
- **PDFKit** for report generation
- **QRCode** library for QR code generation
- **CORS** for cross-origin requests
- **Body-parser** for request parsing

### Frontend
- **React.js** with modern hooks
- **React Router** for navigation
- **Axios** for API requests
- **CSS3** with modern animations
- **Responsive design** principles

## 📋 Prerequisites

- Node.js (v14 or higher)
- MySQL database (XAMPP recommended)
- npm or yarn package manager

## 🚀 Quick Start

### 1. Clone and Setup
```bash
git clone <repository-url>
cd smart-grocery-management
```

### 2. Database Setup
```sql
-- Create database
CREATE DATABASE IF NOT EXISTS smart_grocery;
```

Run the database schema:
```bash
mysql -u root -p smart_grocery < database_schema.sql
```

### 3. Backend Setup
```bash
cd backend
npm install
npm start
```
Backend will run on `http://localhost:5002`

### 4. Frontend Setup
```bash
cd frontend
npm install
npm start
```
Frontend will run on `http://localhost:3000`

## 📊 Database Schema

The application uses MySQL with the following tables:

### Products Table
```sql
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
);
```

### Orders Table
```sql
CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_name VARCHAR(255) NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Order Items Table
```sql
CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);
```

## 🔌 API Endpoints

### Products
- `GET /api/products` - Get all products
- `POST /api/products/add` - Add a new product
- `PUT /api/products/update/:id` - Update product
- `POST /api/products/update-stock` - Update product stock
- `DELETE /api/products/delete/:id` - Delete a product
- `GET /api/products/report` - Generate product PDF report

### Orders
- `GET /api/orders` - Get all orders
- `POST /api/orders/create` - Create a new order
- `GET /api/orders/:id` - Get order details
- `GET /api/orders/report` - Generate order PDF report
- `GET /api/orders/sales-report` - Generate sales PDF report

## 🎨 UI Features

- **Modern Design**: Gradient backgrounds, glassmorphism effects
- **Responsive Layout**: Works on desktop, tablet, and mobile
- **Interactive Elements**: Hover effects, animations, loading states
- **Navigation**: Clean navbar with mobile menu
- **Forms**: Validation, error handling, success feedback
- **Dashboard**: Real-time metrics and quick actions

## 📱 Usage

1. **Login**: Access the application with authentication
2. **Dashboard**: View overview metrics and recent activity
3. **Products**: Manage inventory, add/update products
4. **Orders**: Create new orders, view order history
5. **Reports**: Generate PDF reports for products and sales
6. **Stock Management**: Update inventory levels

## 🏗 Project Structure

```
smart-grocery-management/
├── backend/
│   ├── server.js
│   ├── package.json
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── orderController.js
│   │   └── productController.js
│   ├── models/
│   │   ├── Order.js
│   │   ├── OrderItem.js
│   │   └── Product.js
│   ├── routes/
│   │   ├── orderRoutes.js
│   │   └── productRoutes.js
│   └── utils/
│       └── generatePdf.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── api/
│   │   └── App.js
│   └── package.json
├── database_schema.sql
└── README.md
```

## 🔧 Development Scripts

### Frontend
```bash
npm start          # Start development server
npm run build      # Build for production
npm test           # Run tests
npm run eject      # Eject from Create React App
```

### Backend
```bash
npm start          # Start production server
npm run dev        # Start development server with nodemon
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 📞 Support

For support or questions, please open an issue in the repository.

---

**Built with ❤️ for efficient grocery management**
