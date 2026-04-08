const PDFDocument = require("pdfkit");

exports.generateProductReport = (products, res) => {
  const doc = new PDFDocument();
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", 'inline; filename="product-report.pdf"');

  doc.fontSize(20).text("Product Report", { align: "center" });
  doc.moveDown();

  products.forEach(p => {
    doc.fontSize(12).text(`Name: ${p.name}`);
    doc.text(`Price: $${p.price}`);
    doc.text(`Stock: ${p.stock}`);
    doc.moveDown();
  });

  doc.end();
  doc.pipe(res);
};

exports.generateOrderReport = (orders, res) => {
  const doc = new PDFDocument();
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", 'inline; filename="order-report.pdf"');

  doc.fontSize(20).text("Order Report", { align: "center" });
  doc.moveDown();

  orders.forEach(o => {
    doc.fontSize(12).text(`Order ID: ${o.id}`);
    doc.text(`Customer: ${o.customer_name}`);
    doc.text(`Total: $${o.total}`);
    doc.text(`Date: ${new Date(o.created_at).toLocaleDateString()}`);
    doc.moveDown();
  });

  doc.end();
  doc.pipe(res);
};

exports.generateSalesReport = (orders, res) => {
  const doc = new PDFDocument();
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", 'inline; filename="sales-report.pdf"');

  // Calculate sales totals
  let dailySales = 0;
  let monthlySales = 0;
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  orders.forEach(order => {
    const orderDate = new Date(order.created_at);
    // Daily sales (assuming orders from today)
    if (orderDate.toDateString() === today.toDateString()) {
      dailySales += order.total;
    }
    // Monthly sales
    if (orderDate.getMonth() === currentMonth && orderDate.getFullYear() === currentYear) {
      monthlySales += order.total;
    }
  });

  doc.fontSize(20).text("Sales Report", { align: "center" });
  doc.moveDown();
  
  doc.fontSize(14).text(`Daily Sales Total: $${dailySales.toFixed(2)}`);
  doc.text(`Monthly Sales Total: $${monthlySales.toFixed(2)}`);
  doc.moveDown();

  doc.fontSize(12).text("All Orders:");
  doc.moveDown();

  orders.forEach(o => {
    doc.text(`Order #${o.id} - $${o.total} - ${new Date(o.created_at).toLocaleDateString()}`);
  });

  doc.end();
  doc.pipe(res);
};