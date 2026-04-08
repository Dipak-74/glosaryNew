/**
 * Smart Grocery Manager Pro
 * Fully functional grocery management system with localStorage backend
 * Features: Products, Orders, QR Codes, Reports, Dashboard
 */

(function() {
  'use strict';

  // ===== Storage Manager =====
  const Storage = {
    keys: {
      products: 'grocery_products',
      orders: 'grocery_orders',
      settings: 'grocery_settings',
      auth: 'grocery_auth',
      profile: 'grocery_profile'
    },

    getProducts() {
      const data = localStorage.getItem(this.keys.products);
      return data ? JSON.parse(data) : [];
    },

    saveProducts(products) {
      localStorage.setItem(this.keys.products, JSON.stringify(products));
    },

    getOrders() {
      const data = localStorage.getItem(this.keys.orders);
      return data ? JSON.parse(data) : [];
    },

    saveOrders(orders) {
      localStorage.setItem(this.keys.orders, JSON.stringify(orders));
    },

    getSettings() {
      const data = localStorage.getItem(this.keys.settings);
      return data ? JSON.parse(data) : { taxRate: 0.08 };
    },

    saveSettings(settings) {
      localStorage.setItem(this.keys.settings, JSON.stringify(settings));
    },

    clearAll() {
      localStorage.removeItem(this.keys.products);
      localStorage.removeItem(this.keys.orders);
      localStorage.removeItem(this.keys.settings);
    },

    exportAll() {
      return {
        products: this.getProducts(),
        orders: this.getOrders(),
        settings: this.getSettings(),
        exportedAt: new Date().toISOString()
      };
    },

    importAll(data) {
      if (data.products) this.saveProducts(data.products);
      if (data.orders) this.saveOrders(data.orders);
      if (data.settings) this.saveSettings(data.settings);
    },

    // Auth methods
    getAuth() {
      const data = localStorage.getItem(this.keys.auth);
      return data ? JSON.parse(data) : null;
    },

    saveAuth(auth) {
      localStorage.setItem(this.keys.auth, JSON.stringify(auth));
    },

    clearAuth() {
      localStorage.removeItem(this.keys.auth);
    },

    // Profile methods
    getProfile() {
      const data = localStorage.getItem(this.keys.profile);
      return data ? JSON.parse(data) : this.getDefaultProfile();
    },

    saveProfile(profile) {
      localStorage.setItem(this.keys.profile, JSON.stringify(profile));
    },

    getDefaultProfile() {
      return {
        username: 'admin',
        displayName: 'Administrator',
        email: '',
        phone: '',
        role: 'System Admin'
      };
    }
  };

  // ===== Utility Functions =====
  const Utils = {
    generateId() {
      return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },

    formatCurrency(amount) {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
      }).format(amount);
    },

    formatDate(date) {
      return new Date(date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    },

    formatDateTime(date) {
      return new Date(date).toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    },

    escapeHtml(str) {
      const div = document.createElement('div');
      div.textContent = str;
      return div.innerHTML;
    },

    getCategoryIcon(category) {
      const icons = {
        'Produce': '🥬',
        'Dairy': '🥛',
        'Meat': '🥩',
        'Bakery': '🥖',
        'Beverages': '🥤',
        'Snacks': '🍿',
        'Frozen': '🧊',
        'Canned': '🥫',
        'Household': '🏠',
        'Other': '📦'
      };
      return icons[category] || '📦';
    },

    isExpiringSoon(dateStr, days = 7) {
      if (!dateStr) return false;
      const expiry = new Date(dateStr);
      const today = new Date();
      const diffTime = expiry - today;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays <= days && diffDays >= 0;
    },

    isExpired(dateStr) {
      if (!dateStr) return false;
      const expiry = new Date(dateStr);
      const today = new Date();
      return expiry < today;
    },

    getDaysUntilExpiry(dateStr) {
      if (!dateStr) return null;
      const expiry = new Date(dateStr);
      const today = new Date();
      const diffTime = expiry - today;
      return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }
  };

  // ===== Toast Notifications =====
  const Toast = {
    container: document.getElementById('toast-container'),

    show(message, type = 'info', duration = 4000) {
      const toast = document.createElement('div');
      toast.className = `toast ${type}`;
      
      const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
      };
      
      toast.innerHTML = `
        <i class="fas ${icons[type]}"></i>
        <span>${Utils.escapeHtml(message)}</span>
      `;
      
      this.container.appendChild(toast);
      
      setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(() => toast.remove(), 300);
      }, duration);
    }
  };

  // ===== State Management =====
  const State = {
    products: [],
    orders: [],
    cart: new Map(),
    currentPage: 'dashboard',
    productsPage: 1,
    ordersPage: 1,
    itemsPerPage: 10,
    scanner: null,
    salesChart: null,

    init() {
      this.products = Storage.getProducts();
      this.orders = Storage.getOrders();
      this.loadSampleDataIfEmpty();
    },

    loadSampleDataIfEmpty() {
      if (this.products.length === 0) {
        this.products = [
          { id: Utils.generateId(), name: 'Fresh Apples', category: 'Produce', price: 2.99, stock: 50, size: '1kg', expiry_date: '2026-04-15', description: 'Red delicious apples', createdAt: new Date().toISOString() },
          { id: Utils.generateId(), name: 'Whole Milk', category: 'Dairy', price: 3.49, stock: 30, size: '1 gallon', expiry_date: '2026-04-10', description: 'Fresh whole milk', createdAt: new Date().toISOString() },
          { id: Utils.generateId(), name: 'Chicken Breast', category: 'Meat', price: 8.99, stock: 20, size: '1lb', expiry_date: '2026-04-05', description: 'Boneless chicken breast', createdAt: new Date().toISOString() },
          { id: Utils.generateId(), name: 'White Bread', category: 'Bakery', price: 2.49, stock: 15, size: '1 loaf', expiry_date: '2026-04-04', description: 'Fresh baked white bread', createdAt: new Date().toISOString() },
          { id: Utils.generateId(), name: 'Orange Juice', category: 'Beverages', price: 4.99, stock: 25, size: '64oz', expiry_date: '2026-04-20', description: '100% pure orange juice', createdAt: new Date().toISOString() },
          { id: Utils.generateId(), name: 'Potato Chips', category: 'Snacks', price: 3.29, stock: 40, size: '8oz', expiry_date: '2026-06-01', description: 'Classic potato chips', createdAt: new Date().toISOString() },
          { id: Utils.generateId(), name: 'Frozen Pizza', category: 'Frozen', price: 6.99, stock: 18, size: '12 inch', expiry_date: '2026-08-15', description: 'Pepperoni pizza', createdAt: new Date().toISOString() },
          { id: Utils.generateId(), name: 'Canned Beans', category: 'Canned', price: 1.49, stock: 60, size: '15oz', expiry_date: '2027-01-01', description: 'Black beans', createdAt: new Date().toISOString() }
        ];
        Storage.saveProducts(this.products);
      }
    },

    addProduct(product) {
      product.id = Utils.generateId();
      product.createdAt = new Date().toISOString();
      this.products.push(product);
      Storage.saveProducts(this.products);
      return product;
    },

    updateProduct(id, updates) {
      const index = this.products.findIndex(p => p.id === id);
      if (index !== -1) {
        this.products[index] = { ...this.products[index], ...updates };
        Storage.saveProducts(this.products);
        return this.products[index];
      }
      return null;
    },

    deleteProduct(id) {
      this.products = this.products.filter(p => p.id !== id);
      Storage.saveProducts(this.products);
    },

    addOrder(order) {
      order.id = Utils.generateId();
      order.createdAt = new Date().toISOString();
      this.orders.unshift(order);
      Storage.saveOrders(this.orders);
      
      // Update stock
      order.items.forEach(item => {
        const product = this.products.find(p => p.id === item.productId);
        if (product) {
          product.stock = Math.max(0, product.stock - item.quantity);
        }
      });
      Storage.saveProducts(this.products);
      
      return order;
    },

    deleteOrder(id) {
      this.orders = this.orders.filter(o => o.id !== id);
      Storage.saveOrders(this.orders);
    },

    getProductById(id) {
      return this.products.find(p => p.id === id);
    },

    getOrderById(id) {
      return this.orders.find(o => o.id === id);
    },

    getCategories() {
      const categories = new Set(this.products.map(p => p.category).filter(Boolean));
      return Array.from(categories).sort();
    },

    getLowStockProducts(threshold = 10) {
      return this.products.filter(p => p.stock <= threshold);
    },

    getExpiringProducts(days = 7) {
      return this.products.filter(p => Utils.isExpiringSoon(p.expiry_date, days));
    },

    getTopSellingProducts(limit = 5) {
      const productSales = {};
      this.orders.forEach(order => {
        order.items.forEach(item => {
          if (!productSales[item.productId]) {
            productSales[item.productId] = { quantity: 0, revenue: 0 };
          }
          productSales[item.productId].quantity += item.quantity;
          productSales[item.productId].revenue += item.price * item.quantity;
        });
      });

      return Object.entries(productSales)
        .map(([id, stats]) => ({
          product: this.getProductById(id),
          ...stats
        }))
        .filter(item => item.product)
        .sort((a, b) => b.quantity - a.quantity)
        .slice(0, limit);
    },

    getTodaySales() {
      const today = new Date().toDateString();
      return this.orders.filter(o => new Date(o.createdAt).toDateString() === today);
    },

    getWeeklySales() {
      const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      return this.orders.filter(o => new Date(o.createdAt) >= weekAgo);
    },

    getMonthlySales() {
      const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      return this.orders.filter(o => new Date(o.createdAt) >= monthAgo);
    },

    getSalesByDateRange(startDate, endDate) {
      return this.orders.filter(o => {
        const orderDate = new Date(o.createdAt);
        return orderDate >= startDate && orderDate <= endDate;
      });
    },

    getLowStockProducts() {
      return this.products.filter(p => p.stock <= 10);
    }
  };

  // ===== Cart Management =====
  const Cart = {
    add(productId, quantity = 1) {
      const product = State.getProductById(productId);
      if (!product) return false;
      
      const currentQty = State.cart.get(productId) || 0;
      const newQty = currentQty + quantity;
      
      if (newQty > product.stock) {
        Toast.show(`Only ${product.stock} items available`, 'warning');
        return false;
      }
      
      State.cart.set(productId, newQty);
      return true;
    },

    remove(productId) {
      State.cart.delete(productId);
    },

    update(productId, quantity) {
      const product = State.getProductById(productId);
      if (!product) return false;
      
      if (quantity <= 0) {
        this.remove(productId);
        return true;
      }
      
      if (quantity > product.stock) {
        Toast.show(`Only ${product.stock} items available`, 'warning');
        return false;
      }
      
      State.cart.set(productId, quantity);
      return true;
    },

    clear() {
      State.cart.clear();
    },

    getItems() {
      const items = [];
      State.cart.forEach((quantity, productId) => {
        const product = State.getProductById(productId);
        if (product) {
          items.push({
            productId,
            quantity,
            price: product.price,
            name: product.name
          });
        }
      });
      return items;
    },

    getSubtotal() {
      return this.getItems().reduce((sum, item) => sum + (item.price * item.quantity), 0);
    },

    getTax() {
      const settings = Storage.getSettings();
      return this.getSubtotal() * settings.taxRate;
    },

    getTotal() {
      return this.getSubtotal() + this.getTax();
    },

    getCount() {
      return State.cart.size;
    }
  };

  // ===== UI Renderers =====
  const UI = {
    // Navigation
    switchPage(pageName) {
      document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
      document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
      
      document.getElementById(`page-${pageName}`)?.classList.add('active');
      document.querySelector(`[data-page="${pageName}"]`)?.classList.add('active');
      
      State.currentPage = pageName;
      
      // Refresh page content
      if (pageName === 'dashboard') this.renderDashboard();
      if (pageName === 'products') this.renderProducts();
      if (pageName === 'orders') this.renderOrders();
      if (pageName === 'checkout') this.renderCheckout();
      if (pageName === 'voice-assistant') VoiceAssistant.init();
    },

    // Dashboard
    renderDashboard() {
      const products = State.products;
      const orders = State.orders;
      const todaySales = State.getTodaySales();
      const lowStock = State.getLowStockProducts();
      
      // Update stats
      document.getElementById('dash-total-products').textContent = products.length;
      document.getElementById('dash-total-orders').textContent = orders.length;
      document.getElementById('dash-total-revenue').textContent = Utils.formatCurrency(
        orders.reduce((sum, o) => sum + o.total, 0)
      );
      document.getElementById('dash-low-stock').textContent = lowStock.length;
      
      // Today's stats
      const todayRevenue = todaySales.reduce((sum, o) => sum + o.total, 0);
      document.getElementById('dash-orders-change').textContent = todaySales.length;
      document.getElementById('dash-revenue-change').textContent = Utils.formatCurrency(todayRevenue);
      
      // Update sidebar stats
      document.getElementById('total-products').textContent = products.length;
      document.getElementById('today-sales').textContent = Utils.formatCurrency(todayRevenue);
      
      // Recent orders
      const recentOrdersTbody = document.getElementById('recent-orders-tbody');
      recentOrdersTbody.innerHTML = orders.slice(0, 5).map(order => `
        <tr>
          <td>#${order.id.slice(-6).toUpperCase()}</td>
          <td>${Utils.escapeHtml(order.customerName)}</td>
          <td>${Utils.formatCurrency(order.total)}</td>
          <td><span class="badge badge-success">Completed</span></td>
        </tr>
      `).join('');
      
      // Top products
      const topProducts = State.getTopSellingProducts(5);
      const topProductsList = document.getElementById('top-products-list');
      if (topProducts.length === 0) {
        topProductsList.innerHTML = '<div class="empty-state"><i class="fas fa-chart-bar"></i><p>No sales data yet</p></div>';
      } else {
        topProductsList.innerHTML = topProducts.map((item, index) => `
          <div class="top-product-item">
            <div class="top-product-rank ${index < 3 ? 'top-' + (index + 1) : ''}">${index + 1}</div>
            <div class="top-product-info">
              <div class="top-product-name">${Utils.escapeHtml(item.product.name)}</div>
              <div class="top-product-sales">${item.quantity} sold · ${Utils.formatCurrency(item.revenue)}</div>
            </div>
          </div>
        `).join('');
      }
      
      // Expiring products
      const expiring = State.getExpiringProducts(7);
      const expiringList = document.getElementById('expiring-products-list');
      if (expiring.length === 0) {
        expiringList.innerHTML = '<div class="empty-state"><i class="fas fa-check-circle"></i><p>No products expiring soon</p></div>';
      } else {
        expiringList.innerHTML = expiring.map(p => {
          const days = Utils.getDaysUntilExpiry(p.expiry_date);
          const badgeClass = days <= 2 ? 'danger' : 'warning';
          return `
            <div class="expiring-item">
              <div class="expiring-info">
                <div class="expiring-name">${Utils.escapeHtml(p.name)}</div>
                <div class="expiring-date">${Utils.formatDate(p.expiry_date)}</div>
              </div>
              <span class="expiring-badge ${badgeClass}">${days} days</span>
            </div>
          `;
        }).join('');
      }
      
      // Sales chart
      this.renderSalesChart();
    },

    renderSalesChart() {
      const ctx = document.getElementById('salesChart');
      if (!ctx) return;
      
      const days = parseInt(document.getElementById('chart-period')?.value || 7);
      const labels = [];
      const data = [];
      
      for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        labels.push(date.toLocaleDateString('en-US', { weekday: 'short' }));
        
        const dayOrders = State.orders.filter(o => 
          new Date(o.createdAt).toDateString() === date.toDateString()
        );
        data.push(dayOrders.reduce((sum, o) => sum + o.total, 0));
      }
      
      if (State.salesChart) {
        State.salesChart.destroy();
      }
      
      State.salesChart = new Chart(ctx, {
        type: 'line',
        data: {
          labels,
          datasets: [{
            label: 'Sales',
            data,
            borderColor: '#6366f1',
            backgroundColor: 'rgba(99, 102, 241, 0.1)',
            fill: true,
            tension: 0.4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false }
          },
          scales: {
            y: {
              beginAtZero: true,
              grid: { color: 'rgba(255, 255, 255, 0.1)' },
              ticks: { 
                color: '#94a3b8',
                callback: value => '$' + value
              }
            },
            x: {
              grid: { display: false },
              ticks: { color: '#94a3b8' }
            }
          }
        }
      });
    },

    // Products
    renderProducts() {
      const search = document.getElementById('product-search')?.value.toLowerCase() || '';
      const category = document.getElementById('filter-category')?.value || '';
      const stockFilter = document.getElementById('filter-stock')?.value || '';
      
      let filtered = State.products.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(search) || 
                             (p.description && p.description.toLowerCase().includes(search));
        const matchesCategory = !category || p.category === category;
        const matchesStock = !stockFilter || 
          (stockFilter === 'low' && p.stock <= 10) ||
          (stockFilter === 'out' && p.stock === 0) ||
          (stockFilter === 'available' && p.stock > 0);
        return matchesSearch && matchesCategory && matchesStock;
      });
      
      // Update category filter
      const categorySelect = document.getElementById('filter-category');
      const currentCategories = Array.from(categorySelect.options).map(o => o.value);
      const availableCategories = State.getCategories();
      
      availableCategories.forEach(cat => {
        if (!currentCategories.includes(cat)) {
          const option = document.createElement('option');
          option.value = cat;
          option.textContent = cat;
          categorySelect.appendChild(option);
        }
      });
      
      // Pagination
      const totalPages = Math.ceil(filtered.length / State.itemsPerPage);
      const start = (State.productsPage - 1) * State.itemsPerPage;
      const paginated = filtered.slice(start, start + State.itemsPerPage);
      
      // Render table
      const tbody = document.getElementById('products-tbody');
      tbody.innerHTML = paginated.map(p => {
        const stockPercent = Math.min(100, (p.stock / 50) * 100);
        const stockClass = p.stock <= 5 ? 'low' : p.stock <= 15 ? 'medium' : 'high';
        const isExpiring = Utils.isExpiringSoon(p.expiry_date);
        
        return `
          <tr>
            <td>
              <div style="display:flex;align-items:center;gap:0.75rem">
                <span style="font-size:1.5rem">${Utils.getCategoryIcon(p.category)}</span>
                <div>
                  <div style="font-weight:500">${Utils.escapeHtml(p.name)}</div>
                  <div style="font-size:0.75rem;color:var(--text-secondary)">${Utils.escapeHtml(p.size || '')}</div>
                </div>
              </div>
            </td>
            <td>${Utils.escapeHtml(p.category || '—')}</td>
            <td>${Utils.formatCurrency(p.price)}</td>
            <td>
              <div class="stock-indicator">
                <span>${p.stock}</span>
                <div class="stock-bar">
                  <div class="stock-bar-fill ${stockClass}" style="width:${stockPercent}%"></div>
                </div>
              </div>
            </td>
            <td>
              ${p.expiry_date ? `
                <span class="${isExpiring ? 'text-warning' : ''}">
                  ${Utils.formatDate(p.expiry_date)}
                  ${isExpiring ? '<i class="fas fa-exclamation-triangle"></i>' : ''}
                </span>
              ` : '—'}
            </td>
            <td>
              <button class="btn-action" onclick="App.showQRCode('${p.id}')" title="Show QR">
                <i class="fas fa-qrcode"></i>
              </button>
            </td>
            <td>
              <div class="action-btns">
                <button class="btn-action" onclick="App.editProduct('${p.id}')" title="Edit">
                  <i class="fas fa-edit"></i>
                </button>
                <button class="btn-action danger" onclick="App.deleteProduct('${p.id}')" title="Delete">
                  <i class="fas fa-trash"></i>
                </button>
              </div>
            </td>
          </tr>
        `;
      }).join('');
      
      // Render pagination
      this.renderPagination('products-pagination', State.productsPage, totalPages, (page) => {
        State.productsPage = page;
        this.renderProducts();
      });
    },

    // Orders
    renderOrders() {
      const search = document.getElementById('order-search')?.value.toLowerCase() || '';
      const dateFrom = document.getElementById('order-date-from')?.value;
      const dateTo = document.getElementById('order-date-to')?.value;
      
      let filtered = State.orders.filter(o => {
        const matchesSearch = o.customerName.toLowerCase().includes(search) ||
                             o.id.toLowerCase().includes(search);
        const orderDate = new Date(o.createdAt);
        const matchesFrom = !dateFrom || orderDate >= new Date(dateFrom);
        const matchesTo = !dateTo || orderDate <= new Date(dateTo + 'T23:59:59');
        return matchesSearch && matchesFrom && matchesTo;
      });
      
      const totalPages = Math.ceil(filtered.length / State.itemsPerPage);
      const start = (State.ordersPage - 1) * State.itemsPerPage;
      const paginated = filtered.slice(start, start + State.itemsPerPage);
      
      const tbody = document.getElementById('orders-tbody');
      tbody.innerHTML = paginated.map(o => `
        <tr>
          <td>#${o.id.slice(-6).toUpperCase()}</td>
          <td>${Utils.escapeHtml(o.customerName)}</td>
          <td>${o.items.length} items</td>
          <td>${Utils.formatCurrency(o.total)}</td>
          <td>${Utils.formatDateTime(o.createdAt)}</td>
          <td>
            <div class="action-btns">
              <button class="btn-action" onclick="App.viewOrder('${o.id}')" title="View">
                <i class="fas fa-eye"></i>
              </button>
              <button class="btn-action danger" onclick="App.deleteOrder('${o.id}')" title="Delete">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </td>
        </tr>
      `).join('');
      
      this.renderPagination('orders-pagination', State.ordersPage, totalPages, (page) => {
        State.ordersPage = page;
        this.renderOrders();
      });
    },

    // Checkout
    renderCheckout() {
      const search = document.getElementById('checkout-search')?.value.toLowerCase() || '';
      const container = document.getElementById('checkout-products');
      
      const filtered = State.products.filter(p => {
        return p.stock > 0 && p.name.toLowerCase().includes(search);
      });
      
      container.innerHTML = filtered.map(p => {
        const inCart = State.cart.get(p.id) || 0;
        return `
          <div class="product-item ${inCart > 0 ? 'selected' : ''}" onclick="App.addToCart('${p.id}')">
            <div class="product-item-image">${Utils.getCategoryIcon(p.category)}</div>
            <div class="product-item-name">${Utils.escapeHtml(p.name)}</div>
            <div class="product-item-price">${Utils.formatCurrency(p.price)}</div>
            <div class="product-item-stock">${p.stock} in stock</div>
            ${inCart > 0 ? `<div style="margin-top:0.5rem;color:var(--primary-light);font-size:0.75rem"><i class="fas fa-check"></i> ${inCart} in cart</div>` : ''}
          </div>
        `;
      }).join('');
      
      this.renderCart();
    },

    renderCart() {
      const container = document.getElementById('cart-items');
      const items = Cart.getItems();
      
      if (items.length === 0) {
        container.innerHTML = '<p class="empty-cart">No items added yet</p>';
      } else {
        container.innerHTML = items.map(item => `
          <div class="cart-item">
            <div class="cart-item-info">
              <div class="cart-item-name">${Utils.escapeHtml(item.name)}</div>
              <div class="cart-item-price">${Utils.formatCurrency(item.price)} each</div>
            </div>
            <div class="cart-item-qty">
              <button class="qty-btn" onclick="App.updateCartQty('${item.productId}', ${item.quantity - 1})">−</button>
              <input type="text" value="${item.quantity}" readonly>
              <button class="qty-btn" onclick="App.updateCartQty('${item.productId}', ${item.quantity + 1})">+</button>
            </div>
            <div class="cart-item-total">${Utils.formatCurrency(item.price * item.quantity)}</div>
            <div class="cart-item-remove" onclick="App.removeFromCart('${item.productId}')">
              <i class="fas fa-times"></i>
            </div>
          </div>
        `).join('');
      }
      
      document.getElementById('cart-subtotal').textContent = Utils.formatCurrency(Cart.getSubtotal());
      document.getElementById('cart-tax').textContent = Utils.formatCurrency(Cart.getTax());
      document.getElementById('cart-total').textContent = Utils.formatCurrency(Cart.getTotal());
      document.getElementById('btn-place-order').disabled = items.length === 0 || !document.getElementById('customer-name')?.value.trim();
    },

    renderPagination(containerId, currentPage, totalPages, onPageChange) {
      const container = document.getElementById(containerId);
      if (totalPages <= 1) {
        container.innerHTML = '';
        return;
      }
      
      let html = `
        <button class="page-btn" ${currentPage === 1 ? 'disabled' : ''} onclick="${onPageChange.name}(${currentPage - 1})">
          <i class="fas fa-chevron-left"></i>
        </button>
      `;
      
      for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
          html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" onclick="${onPageChange.name}(${i})">${i}</button>`;
        } else if (i === currentPage - 2 || i === currentPage + 2) {
          html += '<span style="color:var(--text-secondary)">...</span>';
        }
      }
      
      html += `
        <button class="page-btn" ${currentPage === totalPages ? 'disabled' : ''} onclick="${onPageChange.name}(${currentPage + 1})">
          <i class="fas fa-chevron-right"></i>
        </button>
      `;
      
      container.innerHTML = html;
    },

    // Modals
    openModal(modalId) {
      document.getElementById(modalId).classList.add('active');
    },

    closeModal(modalId) {
      document.getElementById(modalId).classList.remove('active');
    },

    closeAllModals() {
      document.querySelectorAll('.modal').forEach(m => m.classList.remove('active'));
    }
  };

  // ===== QR Code Functions =====
  const QR = {
    currentScannedProduct: null,

    generate(productId) {
      const product = State.getProductById(productId);
      if (!product) return null;
      
      const data = JSON.stringify({
        type: 'product',
        id: product.id,
        name: product.name,
        price: product.price
      });
      
      return data;
    },

    show(productId) {
      const data = this.generate(productId);
      const product = State.getProductById(productId);
      
      document.getElementById('qr-product-name').textContent = product.name;
      
      const container = document.getElementById('qr-code-container');
      container.innerHTML = '';
      
      new QRCode(container, {
        text: data,
        width: 200,
        height: 200,
        colorDark: '#000000',
        colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.H
      });
      
      UI.openModal('modal-qr');
    },

    async startScanner() {
      if (!document.getElementById('qr-reader')) return;
      
      try {
        State.scanner = new Html5Qrcode('qr-reader');
        
        await State.scanner.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 250, height: 250 } },
          (decodedText) => {
            this.handleScan(decodedText);
          },
          () => {}
        );
        
        document.getElementById('btn-start-scanner').disabled = true;
        document.getElementById('btn-stop-scanner').disabled = false;
      } catch (err) {
        Toast.show('Could not start camera: ' + err.message, 'error');
      }
    },

    async stopScanner() {
      if (State.scanner) {
        await State.scanner.stop();
        State.scanner = null;
      }
      document.getElementById('btn-start-scanner').disabled = false;
      document.getElementById('btn-stop-scanner').disabled = true;
    },

    handleScan(data) {
      try {
        const parsed = JSON.parse(data);
        if (parsed.type === 'product' && parsed.id) {
          const product = State.getProductById(parsed.id);
          if (product) {
            this.displayScannedProduct(product);
            this.stopScanner();
          }
        }
      } catch (e) {
        // Try to find product by ID directly
        const product = State.getProductById(data);
        if (product) {
          this.displayScannedProduct(product);
          this.stopScanner();
        }
      }
    },

    displayScannedProduct(product) {
      this.currentScannedProduct = product;
      
      const container = document.getElementById('scan-result');
      container.innerHTML = `
        <div class="scanned-product">
          <div class="scanned-product-icon">${Utils.getCategoryIcon(product.category)}</div>
          <h4>${Utils.escapeHtml(product.name)}</h4>
          <p style="font-size:1.5rem;color:var(--primary-light);font-weight:700">${Utils.formatCurrency(product.price)}</p>
          <p>Stock: ${product.stock} units</p>
          <p>Category: ${product.category}</p>
          <div style="margin-top:1rem;display:flex;gap:0.75rem;justify-content:center">
            <button class="btn btn-secondary" onclick="App.addToCart('${product.id}'); UI.switchPage('checkout');">
              <i class="fas fa-cart-plus"></i> Add to Cart
            </button>
          </div>
        </div>
      `;
      
      // Enable create order button
      document.getElementById('btn-create-order-from-scan').disabled = false;
    },

    // File upload handling
    async handleFileUpload(file) {
      if (!file) return;
      
      try {
        // Show preview
        const reader = new FileReader();
        reader.onload = (e) => {
          document.getElementById('qr-preview-img').src = e.target.result;
          document.getElementById('qr-upload-area').classList.add('hidden');
          document.getElementById('qr-upload-preview').classList.remove('hidden');
        };
        reader.readAsDataURL(file);
        
        // Scan the QR code from file
        const html5QrCode = new Html5Qrcode('qr-reader');
        const result = await html5QrCode.scanFile(file, true);
        
        if (result) {
          this.handleScan(result);
          Toast.show('QR code scanned successfully!', 'success');
        }
        
        html5QrCode.clear();
      } catch (err) {
        Toast.show('Could not read QR code from image: ' + err.message, 'error');
      }
    },

    clearUpload() {
      document.getElementById('qr-file-input').value = '';
      document.getElementById('qr-preview-img').src = '';
      document.getElementById('qr-upload-area').classList.remove('hidden');
      document.getElementById('qr-upload-preview').classList.add('hidden');
    }
  };

  // ===== Authentication =====
  const Auth = {
    currentUser: null,
    profile: null,

    // Default credentials (in production, this should be hashed)
    defaultCredentials: {
      username: 'admin',
      password: 'admin123'
    },

    init() {
      // Check if already logged in
      const session = Storage.getAuth();
      if (session && session.isLoggedIn) {
        this.currentUser = session;
        this.profile = Storage.getProfile();
        this.showApp();
      } else {
        this.showLogin();
      }
    },

    login(username, password) {
      // Get stored credentials or use default
      const storedProfile = Storage.getProfile();
      const validUsername = storedProfile.username || this.defaultCredentials.username;
      const validPassword = storedProfile.password || this.defaultCredentials.password;

      if (username === validUsername && password === validPassword) {
        this.currentUser = { username, isLoggedIn: true, loginTime: new Date().toISOString() };
        this.profile = storedProfile;
        Storage.saveAuth(this.currentUser);
        this.showApp();
        return { success: true };
      } else {
        return { success: false, error: 'Invalid username or password' };
      }
    },

    logout() {
      this.currentUser = null;
      Storage.clearAuth();
      this.showLogin();
      Toast.show('Logged out successfully', 'success');
    },

    showLogin() {
      document.getElementById('login-screen').classList.remove('hidden');
      document.getElementById('main-app').classList.add('hidden');
    },

    showApp() {
      document.getElementById('login-screen').classList.add('hidden');
      document.getElementById('main-app').classList.remove('hidden');
      this.updateHeader();
    },

    updateHeader() {
      const displayName = this.profile?.displayName || this.currentUser?.username || 'Admin';
      document.getElementById('header-username').textContent = displayName;
      document.getElementById('profile-display-name').textContent = displayName;
    },

    updateProfile(updates) {
      this.profile = { ...this.profile, ...updates };
      Storage.saveProfile(this.profile);
      this.updateHeader();
    },

    changePassword(currentPassword, newPassword) {
      const validPassword = this.profile.password || this.defaultCredentials.password;
      
      if (currentPassword !== validPassword) {
        return { success: false, error: 'Current password is incorrect' };
      }

      this.profile.password = newPassword;
      Storage.saveProfile(this.profile);
      return { success: true };
    },

    loadProfileForm() {
      const profile = this.profile;
      document.getElementById('profile-username').value = profile.username || 'admin';
      document.getElementById('profile-displayname').value = profile.displayName || '';
      document.getElementById('profile-email').value = profile.email || '';
      document.getElementById('profile-phone').value = profile.phone || '';
      
      // Clear password fields
      document.getElementById('profile-current-password').value = '';
      document.getElementById('profile-new-password').value = '';
      document.getElementById('profile-confirm-password').value = '';
      document.getElementById('profile-error').textContent = '';
      document.getElementById('profile-success').textContent = '';
    }
  };

  // ===== Voice Assistant =====
  const VoiceAssistant = {
    recognition: null,
    isListening: false,
    commandHistory: [],
    isInConversation: false,
    conversationContext: null,
    pendingQuestion: null,
    wakeWordDetected: false,
    continuousMode: false,
    silenceTimer: null,
    lastTranscript: '',
    lastProcessedTranscript: null,

    init() {
      // Check for browser support
      if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        this.recognition = new SpeechRecognition();
        this.recognition.continuous = true;
        this.recognition.interimResults = true;
        this.recognition.lang = 'en-US';

        this.recognition.onstart = () => {
          this.isListening = true;
          this.updateUIState('listening');
        };

        this.recognition.onend = () => {
          this.isListening = false;
          this.updateUIState('ready');
          
          // Auto-restart if in continuous mode
          if (this.continuousMode) {
            setTimeout(() => this.start(), 100);
          }
        };

        this.recognition.onresult = (event) => {
          const results = event.results;
          const lastResult = results[results.length - 1];
          const transcript = lastResult[0].transcript;
          const isFinal = lastResult.isFinal;
          
          // Show interim results
          this.showInterimTranscript(transcript, isFinal);
          
          if (isFinal) {
            // Prevent duplicate processing of same transcript
            const trimmedTranscript = transcript.toLowerCase().trim();
            if (trimmedTranscript === this.lastProcessedTranscript) {
              console.log('Duplicate transcript ignored:', transcript);
              return;
            }
            this.lastProcessedTranscript = trimmedTranscript;
            this.lastTranscript = transcript;
            
            // Check for wake word in continuous mode
            if (this.continuousMode && !this.wakeWordDetected) {
              if (this.detectWakeWord(transcript)) {
                this.wakeWordDetected = true;
                this.speak('Yes, I\'m listening. How can I help?');
                this.resetSilenceTimer();
              }
            } else {
              // Process command
              this.handleCommand(transcript);
              this.resetSilenceTimer();
              // Reset wake word after processing command
              if (this.continuousMode) {
                setTimeout(() => {
                  this.wakeWordDetected = false;
                  this.lastProcessedTranscript = null;
                }, 500);
              }
            }
          }
        };

        this.recognition.onerror = (event) => {
          console.error('Speech recognition error:', event.error);
          if (event.error === 'no-speech') {
            // Ignore no-speech errors in continuous mode
            return;
          }
          this.isListening = false;
          this.updateUIState('error');
          Toast.show('Voice recognition error. Please try again.', 'error');
          
          // Reset conversation on error
          if (this.isInConversation) {
            this.endConversation();
          }
        };
      } else {
        this.updateUIState('unsupported');
      }
    },

    // Wake word detection
    wakeWords: ['hey assistant', 'hey grocery', 'ok assistant', 'hi assistant', 'hello assistant', 'listen'],
    
    detectWakeWord(transcript) {
      const lower = transcript.toLowerCase().trim();
      return this.wakeWords.some(word => lower.includes(word));
    },

    showInterimTranscript(transcript, isFinal) {
      const transcriptEl = document.getElementById('voice-transcript');
      if (transcriptEl) {
        const className = isFinal ? 'voice-transcript-text' : 'voice-transcript-interim';
        const opacity = isFinal ? '1' : '0.6';
        transcriptEl.innerHTML = `<p class="${className}" style="opacity:${opacity}">"${Utils.escapeHtml(transcript)}"${isFinal ? '' : '...'}</p>`;
      }
    },

    resetSilenceTimer() {
      if (this.silenceTimer) {
        clearTimeout(this.silenceTimer);
      }
      // Reset wake word detection after 10 seconds of silence
      this.silenceTimer = setTimeout(() => {
        if (this.wakeWordDetected && !this.isInConversation) {
          this.wakeWordDetected = false;
          this.updateUIState('listening');
        }
      }, 10000);
    },

    toggleContinuousMode() {
      this.continuousMode = !this.continuousMode;
      if (this.continuousMode) {
        this.wakeWordDetected = false;
        this.start();
        Toast.show('Continuous listening enabled. Say "Hey Assistant" to wake me up.', 'success');
      } else {
        this.stop();
        Toast.show('Continuous listening disabled.', 'info');
      }
    },

    toggle() {
      if (!this.recognition) {
        Toast.show('Voice recognition not supported in this browser', 'error');
        return;
      }

      if (this.isListening) {
        this.stop();
        this.endConversation();
        this.lastProcessedTranscript = null;
      } else {
        this.lastProcessedTranscript = null;
        this.start();
      }
    },

    start() {
      if (this.recognition) {
        try {
          this.recognition.start();
        } catch (e) {
          console.error('Failed to start recognition:', e);
        }
      }
    },

    stop() {
      if (this.recognition) {
        this.recognition.stop();
      }
    },

    startConversation(context) {
      this.isInConversation = true;
      this.conversationContext = context;
    },

    endConversation() {
      this.isInConversation = false;
      this.conversationContext = null;
      this.pendingQuestion = null;
    },

    updateUIState(state) {
      const micBtn = document.getElementById('btn-start-voice');
      const waves = document.getElementById('voice-waves');
      const statusDot = document.querySelector('.status-dot');
      const statusText = document.getElementById('status-text');

      if (state === 'listening') {
        micBtn?.classList.add('listening');
        waves?.classList.add('active');
        statusDot?.classList.add('listening');
        if (statusText) statusText.textContent = this.isInConversation ? 'Listening for answer...' : 'Listening...';
      } else if (state === 'ready') {
        micBtn?.classList.remove('listening');
        waves?.classList.remove('active');
        statusDot?.classList.remove('listening');
        if (statusText) statusText.textContent = this.isInConversation ? 'Waiting for your response...' : 'Ready';
      } else if (state === 'error') {
        micBtn?.classList.remove('listening');
        waves?.classList.remove('active');
        statusDot?.classList.remove('listening');
        if (statusText) statusText.textContent = 'Error';
      } else if (state === 'unsupported') {
        if (statusText) statusText.textContent = 'Not Supported';
        if (micBtn) micBtn.disabled = true;
      }
    },

    askQuestion(question, context, callback) {
      this.pendingQuestion = { question, context, callback };
      this.speak(question, () => {
        // Start listening for answer after speaking
        setTimeout(() => this.start(), 300);
      });
      
      // Show question in UI
      const transcriptEl = document.getElementById('voice-transcript');
      if (transcriptEl) {
        transcriptEl.innerHTML = `
          <div style="text-align:center">
            <p style="color:var(--primary-light);font-size:0.875rem;margin-bottom:0.5rem">AI Asked:</p>
            <p class="voice-transcript-text" style="font-style:italic">"${Utils.escapeHtml(question)}"</p>
          </div>
        `;
      }
    },

    // Smart command patterns for better understanding
    commandPatterns: {
      // Navigation patterns
      dashboard: [/dashboard/, /home/, /main page/, /go to start/],
      products: [/products?/, /inventory/, /stock items?/, /what do we have/],
      orders: [/orders?/, /sales/, /transactions/, /purchases/],
      checkout: [/new order/, /create order/, /checkout/, /sell/, /make a sale/, /billing/],
      reports: [/reports?/, /analytics/, /statistics/, /data/],
      qrscanner: [/qr/, /scanner/, /scan/, /camera/, /barcode/],
      
      // Product patterns
      addProduct: [/add product/, /new product/, /create product/, /add item/],
      searchProduct: [/search (?:for )?(.+)/, /find (.+)/, /lookup (.+)/, /where is (.+)/, /do we have (.+)/],
      lowStock: [/low stock/, /running out/, /out of stock/, /need to order/, /reorder/],
      expiring: [/expiring/, /expired/, /going bad/, /freshness/],
      
      // Order patterns  
      latestOrders: [/latest orders?/, /recent orders?/, /last orders?/, /new orders?/],
      todaySales: [/today'?s?(?: sales)?/, /sales today/, /how many orders today/, /today'?s? orders?/],
      
      // Information patterns
      totalProducts: [/how many products/, /total products/, /product count/, /inventory count/, /what do we have/],
      totalOrders: [/how many orders/, /total orders/, /order count/, /how many sales/],
      revenue: [/revenue/, /sales total/, /how much money/, /how much did (?:we|i) make/, /earnings/, /profit/],
      topProducts: [/top products/, /best selling/, /popular items/, /what sells/],
      
      // Smart queries
      priceCheck: [/how much (?:is|does) (.+) cost/, /price of (.+)/, /what'?s? the price of (.+)/],
      stockCheck: [/how many (.+) (?:do we have|in stock)/, /stock of (.+)/, /quantity of (.+)/],
      categoryCheck: [/show (.+) products/, /(.+) items/, /what (.+) do we have/],
      
      // Actions
      export: [/export/, /download/, /save data/, /backup/],
      clear: [/clear/, /reset/, /delete all/, /start over/],
      help: [/help/, /what can you do/, /commands/, /assist(?:ance)?/, /support/],
      
      // Time/Date
      time: [/what time/, /current time/, /time is it/],
      date: [/what date/, /today'?s? date/, /what day/, /current date/],
      
      // AI Features
      aiInsights: [/ai insights/, /smart analysis/, /predictions/, /forecast/, /recommendations/],
      demandForecast: [/demand/, /forecast/, /prediction/, /will sell/, /how much will/],
      pricing: [/pricing/, /price suggest/, /discount/, /offer/],
      
      // Conversation
      yes: [/yes/, /yeah/, /sure/, /okay/, /ok/, /yep/, /please/, /show me/, /why not/, /go ahead/],
      no: [/no/, /nope/, /nah/, /not now/, /no thanks/, /cancel/, /stop/, /never mind/]
    },

    // Intent classification
    classifyIntent(command) {
      for (const [intent, patterns] of Object.entries(this.commandPatterns)) {
        for (const pattern of patterns) {
          const match = command.match(pattern);
          if (match) {
            return { intent, match };
          }
        }
      }
      return { intent: 'unknown', match: null };
    },

    handleCommand(transcript) {
      const command = transcript.toLowerCase().trim();
      
      // Display the command
      const transcriptEl = document.getElementById('voice-transcript');
      if (transcriptEl) {
        transcriptEl.innerHTML = `<p class="voice-transcript-text">"${Utils.escapeHtml(transcript)}"</p>`;
      }

      // Check if we're in a conversation and expecting an answer
      if (this.isInConversation && this.pendingQuestion) {
        this.handleConversationResponse(command);
        return;
      }

      // Classify intent
      const { intent, match } = this.classifyIntent(command);
      
      // Process based on intent
      let result = '';
      let success = true;
      let startConv = false;

      switch(intent) {
        // Navigation
        case 'dashboard':
          UI.switchPage('dashboard');
          result = 'Opened dashboard';
          break;
        case 'products':
          UI.switchPage('products');
          result = 'Showing products page';
          break;
        case 'orders':
          UI.switchPage('orders');
          result = 'Showing orders page';
          break;
        case 'checkout':
          UI.switchPage('checkout');
          result = 'Opened checkout for new order';
          break;
        case 'reports':
          UI.switchPage('reports');
          result = 'Opened reports page';
          break;
        case 'qrscanner':
          UI.switchPage('qr-scanner');
          result = 'Opened QR scanner';
          break;
          
        // Product commands
        case 'addProduct':
          UI.switchPage('products');
          setTimeout(() => document.getElementById('btn-add-product')?.click(), 300);
          result = 'Opening add product form';
          break;
          
        case 'searchProduct':
          const searchTerm = match[1]?.trim();
          if (searchTerm) {
            UI.switchPage('products');
            setTimeout(() => {
              const searchInput = document.getElementById('product-search');
              if (searchInput) {
                searchInput.value = searchTerm;
                searchInput.dispatchEvent(new Event('input'));
              }
            }, 300);
            result = `Searching for "${searchTerm}"`;
          } else {
            result = 'What would you like to search for?';
            success = false;
          }
          break;
          
        case 'lowStock':
          UI.switchPage('products');
          setTimeout(() => {
            const filter = document.getElementById('filter-stock');
            if (filter) {
              filter.value = 'low';
              filter.dispatchEvent(new Event('change'));
            }
          }, 300);
          result = 'Showing low stock products';
          break;
          
        case 'expiring':
          this.handleExpiringProducts();
          result = 'Checking for expiring products';
          break;
          
        // Order commands
        case 'latestOrders':
          UI.switchPage('orders');
          result = 'Showing latest orders';
          break;
          
        case 'todaySales':
          this.handleTodaySales();
          result = 'Showing today\'s sales';
          break;
          
        // Information commands
        case 'totalProducts':
          this.handleTotalProducts();
          startConv = true;
          break;
          
        case 'totalOrders':
          this.handleTotalOrders();
          startConv = true;
          break;
          
        case 'revenue':
          this.handleRevenue();
          startConv = true;
          break;
          
        case 'topProducts':
          this.handleTopProducts();
          result = 'Showing top selling products';
          break;
          
        // Smart queries
        case 'priceCheck':
          const priceProduct = match[1]?.trim();
          this.handlePriceCheck(priceProduct);
          result = `Checking price for ${priceProduct}`;
          break;
          
        case 'stockCheck':
          const stockProduct = match[1]?.trim();
          this.handleStockCheck(stockProduct);
          result = `Checking stock for ${stockProduct}`;
          break;
          
        case 'categoryCheck':
          const category = match[1]?.trim();
          this.handleCategoryCheck(category);
          result = `Showing ${category} products`;
          break;
          
        // AI Features
        case 'aiInsights':
          this.handleAIInsights();
          result = 'Opening AI insights dashboard';
          break;
          
        case 'demandForecast':
          this.handleDemandForecast();
          result = 'Showing demand forecast';
          break;
          
        case 'pricing':
          this.handlePricingRecommendations();
          result = 'Showing pricing recommendations';
          break;
          
        // Actions
        case 'export':
          this.handleExport();
          result = 'Exporting data';
          break;
          
        case 'clear':
          this.handleClearData();
          result = 'Clearing data';
          break;
          
        case 'help':
          this.handleHelp();
          result = 'Showing help information';
          break;
          
        case 'time':
          result = `Current time is ${new Date().toLocaleTimeString()}`;
          break;
          
        case 'date':
          result = `Today is ${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`;
          break;
          
        default:
          // Try fuzzy matching for unknown commands
          result = this.handleFuzzyCommand(command);
          if (!result) {
            result = 'I didn\'t understand that. Try saying "help" for available commands, or ask about products, orders, or sales.';
            success = false;
          }
      }

      // Add to history
      this.addToHistory(transcript, result, success);

      // Speak the result
      if (!startConv) {
        this.speak(result);
      } else {
        this.speak(result); // Will continue with conversation after
      }

      // Show toast
      Toast.show(result, success ? 'success' : 'warning');
    },

    handleConversationResponse(response) {
      const lowerResponse = response.toLowerCase().trim();
      
      // Check for yes/no responses
      const isYes = ['yes', 'yeah', 'sure', 'okay', 'ok', 'yep', 'please', 'show me', 'yes please', 'why not'].some(word => lowerResponse.includes(word));
      const isNo = ['no', 'nope', 'nah', 'not now', 'no thanks', 'cancel', 'stop'].some(word => lowerResponse.includes(word));
      
      if (isYes && this.pendingQuestion) {
        this.pendingQuestion.callback('yes');
      } else if (isNo) {
        this.speak('Okay, let me know if you need anything else.');
        this.endConversation();
        this.addToHistory(response, 'User declined follow-up', true);
      } else {
        // Unclear response
        this.speak('I didn\'t catch that. Please say yes or no.');
        // Will auto-restart listening due to conversation mode
      }
    },

    handleProductFollowUp(response) {
      if (response === 'yes') {
        UI.switchPage('products');
        this.speak('Showing all products');
        this.addToHistory('User: Yes', 'Showing products page', true);
      }
      this.endConversation();
    },

    handleOrderFollowUp(response) {
      if (response === 'yes') {
        UI.switchPage('orders');
        this.speak('Showing your orders');
        this.addToHistory('User: Yes', 'Showing orders page', true);
      }
      this.endConversation();
    },

    handleRevenueFollowUp(response) {
      if (response === 'yes') {
        UI.switchPage('reports');
        setTimeout(() => {
          document.getElementById('btn-generate-sales')?.click();
        }, 500);
        this.speak('Opening sales report');
        this.addToHistory('User: Yes', 'Generated sales report', true);
      }
      this.endConversation();
    },

    handleTodaySalesFollowUp(response) {
      if (response === 'yes') {
        UI.switchPage('orders');
        const today = new Date().toISOString().split('T')[0];
        setTimeout(() => {
          document.getElementById('order-date-from').value = today;
          document.getElementById('order-date-to').value = today;
          document.getElementById('order-date-from')?.dispatchEvent(new Event('change'));
        }, 300);
        this.speak("Showing today's orders");
        this.addToHistory('User: Yes', "Showing today's orders", true);
      }
      this.endConversation();
    },

    handleLowStockFollowUp(response) {
      if (response === 'yes') {
        UI.switchPage('products');
        setTimeout(() => {
          const filter = document.getElementById('filter-stock');
          if (filter) {
            filter.value = 'low';
            filter.dispatchEvent(new Event('change'));
          }
        }, 300);
        this.speak('Showing low stock products');
        this.addToHistory('User: Yes', 'Showing low stock products', true);
      }
      this.endConversation();
    },

    // ===== NEW SMART HANDLERS =====
    
    handleExpiringProducts() {
      const expiring = State.products.filter(p => {
        if (!p.expiryDate) return false;
        const daysUntil = Math.ceil((new Date(p.expiryDate) - new Date()) / (1000 * 60 * 60 * 24));
        return daysUntil <= 7 && daysUntil >= 0;
      });
      
      if (expiring.length > 0) {
        this.speak(`You have ${expiring.length} products expiring soon. Showing them now.`);
        UI.switchPage('products');
        // Sort by expiry date
        State.products.sort((a, b) => new Date(a.expiryDate) - new Date(b.expiryDate));
        Products.render();
      } else {
        this.speak('Good news! No products are expiring in the next 7 days.');
      }
    },
    
    handleTodaySales() {
      const todayOrders = State.getTodaySales();
      const todayRevenue = todayOrders.reduce((sum, o) => sum + o.total, 0);
      const result = `Today you have ${todayOrders.length} orders with ${Utils.formatCurrency(todayRevenue)} in sales`;
      
      this.speak(result);
      
      setTimeout(() => {
        this.startConversation('today_sales');
        this.askQuestion(
          `Today: ${todayOrders.length} orders, ${Utils.formatCurrency(todayRevenue)}. View them?`,
          'today_sales',
          (response) => this.handleTodaySalesFollowUp(response)
        );
      }, 2500);
    },
    
    handleTotalProducts() {
      const count = State.products.length;
      const categories = [...new Set(State.products.map(p => p.category))];
      const lowStock = State.products.filter(p => p.stock <= 10).length;
      
      this.speak(`You have ${count} products across ${categories.length} categories. ${lowStock} need restocking.`);
      
      setTimeout(() => {
        this.startConversation('products');
        this.askQuestion(
          `${count} products, ${lowStock} low stock. View products or low stock first?`,
          'products',
          (response) => this.handleSmartProductFollowUp(response)
        );
      }, 3000);
    },
    
    handleTotalOrders() {
      const count = State.orders.length;
      const todayCount = State.getTodaySales().length;
      const weekRevenue = State.getWeeklySales().reduce((sum, o) => sum + o.total, 0);
      
      this.speak(`Total orders: ${count}. Today: ${todayCount} orders. This week: ${Utils.formatCurrency(weekRevenue)}.`);
      
      setTimeout(() => {
        this.startConversation('orders');
        this.askQuestion(
          `${count} total orders. View all, today, or this week?`,
          'orders',
          (response) => this.handleSmartOrderFollowUp(response)
        );
      }, 3000);
    },
    
    handleRevenue() {
      const total = State.orders.reduce((sum, o) => sum + o.total, 0);
      const today = State.getTodaySales().reduce((sum, o) => sum + o.total, 0);
      const week = State.getWeeklySales().reduce((sum, o) => sum + o.total, 0);
      const avgOrder = State.orders.length > 0 ? total / State.orders.length : 0;
      
      this.speak(`Total revenue: ${Utils.formatCurrency(total)}. Today: ${Utils.formatCurrency(today)}. This week: ${Utils.formatCurrency(week)}. Average order: ${Utils.formatCurrency(avgOrder)}.`);
      
      setTimeout(() => {
        this.startConversation('revenue');
        this.askQuestion(
          `Revenue analyzed. Generate sales report?`,
          'revenue',
          (response) => this.handleRevenueFollowUp(response)
        );
      }, 4000);
    },
    
    handleTopProducts() {
      const productSales = {};
      State.orders.forEach(order => {
        order.items.forEach(item => {
          productSales[item.name] = (productSales[item.name] || 0) + item.quantity;
        });
      });
      
      const sorted = Object.entries(productSales)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);
      
      if (sorted.length > 0) {
        const topList = sorted.map(([name, qty], i) => `${i + 1}. ${name}: ${qty} sold`).join('. ');
        this.speak(`Top 5 products: ${topList}`);
      } else {
        this.speak('No sales data available yet.');
      }
    },
    
    handlePriceCheck(productName) {
      if (!productName) {
        this.speak('Which product would you like to check the price for?');
        return;
      }
      
      const matches = State.products.filter(p => 
        p.name.toLowerCase().includes(productName.toLowerCase())
      );
      
      if (matches.length === 1) {
        this.speak(`${matches[0].name} costs ${Utils.formatCurrency(matches[0].price)}. Stock: ${matches[0].stock} units.`);
      } else if (matches.length > 1) {
        const list = matches.slice(0, 3).map(p => `${p.name}: ${Utils.formatCurrency(p.price)}`).join(', ');
        this.speak(`Found ${matches.length} matches: ${list}${matches.length > 3 ? ' and more' : ''}.`);
      } else {
        this.speak(`Could not find product "${productName}".`);
      }
    },
    
    handleStockCheck(productName) {
      if (!productName) {
        this.speak('Which product would you like to check stock for?');
        return;
      }
      
      const matches = State.products.filter(p => 
        p.name.toLowerCase().includes(productName.toLowerCase())
      );
      
      if (matches.length === 1) {
        const p = matches[0];
        const status = p.stock === 0 ? 'Out of stock' : p.stock <= 10 ? 'Low stock' : 'In stock';
        this.speak(`${p.name}: ${p.stock} units. Status: ${status}.`);
      } else if (matches.length > 1) {
        const list = matches.slice(0, 3).map(p => `${p.name}: ${p.stock}`).join(', ');
        this.speak(`Found ${matches.length} matches: ${list}.`);
      } else {
        this.speak(`Could not find "${productName}".`);
      }
    },
    
    handleCategoryCheck(category) {
      const matches = State.products.filter(p => 
        p.category?.toLowerCase().includes(category.toLowerCase())
      );
      
      if (matches.length > 0) {
        this.speak(`Found ${matches.length} ${category} products. Showing them now.`);
        UI.switchPage('products');
        setTimeout(() => {
          const filter = document.getElementById('filter-category');
          if (filter) {
            filter.value = matches[0].category;
            filter.dispatchEvent(new Event('change'));
          }
        }, 300);
      } else {
        this.speak(`No products found in category "${category}".`);
      }
    },
    
    handleAIInsights() {
      this.speak('Opening AI insights dashboard with demand forecasts and recommendations.');
      // Could integrate with AI API here
      UI.switchPage('dashboard');
      Toast.show('AI Insights: Connect to AI API for advanced analytics', 'info');
    },
    
    handleDemandForecast() {
      this.speak('Analyzing sales patterns for demand forecasting.');
      Toast.show('Demand Forecast: Connect to AI API for predictions', 'info');
    },
    
    handlePricingRecommendations() {
      this.speak('Checking for pricing optimization opportunities.');
      Toast.show('Pricing AI: Connect to AI API for recommendations', 'info');
    },
    
    handleExport() {
      const data = Storage.exportAll();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `grocery_backup_${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      this.speak('Data exported successfully.');
    },
    
    handleClearData() {
      this.startConversation('clear_data');
      this.askQuestion(
        'Are you sure you want to clear all data? This cannot be undone.',
        'clear_data',
        (response) => {
          if (response === 'yes') {
            Storage.clearAll();
            State.init();
            this.speak('All data has been cleared.');
            location.reload();
          } else {
            this.speak('Data clear cancelled.');
          }
          this.endConversation();
        }
      );
    },
    
    handleHelp() {
      const helpText = `Here's what I can do: 
        Navigation: Say "dashboard", "products", "orders", or "checkout". 
        Search: Say "search for milk" or "find apples". 
        Information: Ask "how many products", "total revenue", or "today's sales". 
        Stock: Say "low stock" or "how many bananas". 
        AI: Say "AI insights" or "pricing recommendations". 
        Try: "What time is it" or "export data".`;
      this.speak(helpText);
    },
    
    handleFuzzyCommand(command) {
      // Fuzzy matching for common variations
      if (command.includes('sell') || command.includes('sale') || command.includes('bill')) {
        UI.switchPage('checkout');
        return 'Opening checkout for new sale';
      }
      if (command.includes('back') || command.includes('previous')) {
        history.back();
        return 'Going back';
      }
      if (command.includes('refresh') || command.includes('reload')) {
        location.reload();
        return 'Refreshing page';
      }
      if (command.includes('logout') || command.includes('sign out')) {
        Auth.logout();
        return 'Logging out';
      }
      return null;
    },
    
    // Smart follow-up handlers
    handleSmartProductFollowUp(response) {
      const lower = response.toLowerCase();
      if (lower.includes('low') || lower.includes('stock')) {
        UI.switchPage('products');
        setTimeout(() => {
          const filter = document.getElementById('filter-stock');
          if (filter) {
            filter.value = 'low';
            filter.dispatchEvent(new Event('change'));
          }
        }, 300);
        this.speak('Showing low stock products');
      } else {
        UI.switchPage('products');
        this.speak('Showing all products');
      }
      this.endConversation();
    },
    
    handleSmartOrderFollowUp(response) {
      const lower = response.toLowerCase();
      UI.switchPage('orders');
      
      if (lower.includes('today')) {
        const today = new Date().toISOString().split('T')[0];
        setTimeout(() => {
          document.getElementById('order-date-from').value = today;
          document.getElementById('order-date-to').value = today;
          document.getElementById('order-date-from')?.dispatchEvent(new Event('change'));
        }, 300);
        this.speak("Showing today's orders");
      } else if (lower.includes('week')) {
        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        setTimeout(() => {
          document.getElementById('order-date-from').value = weekAgo;
          document.getElementById('order-date-to').value = new Date().toISOString().split('T')[0];
          document.getElementById('order-date-from')?.dispatchEvent(new Event('change'));
        }, 300);
        this.speak('Showing this week\'s orders');
      } else {
        this.speak('Showing all orders');
      }
      this.endConversation();
    },

    speak(text, onEnd) {
      if ('speechSynthesis' in window) {
        // Cancel any ongoing speech
        window.speechSynthesis.cancel();
        
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1;
        utterance.pitch = 1;
        utterance.volume = 1;
        
        if (onEnd) {
          utterance.onend = onEnd;
        }
        
        window.speechSynthesis.speak(utterance);
      }
    },

    addToHistory(command, result, success) {
      const item = {
        command,
        result,
        success,
        time: new Date()
      };
      this.commandHistory.unshift(item);
      this.renderHistory();
    },

    renderHistory() {
      const container = document.getElementById('voice-history');
      if (!container) return;

      if (this.commandHistory.length === 0) {
        container.innerHTML = '<p class="empty-history">No commands yet. Try speaking a command!</p>';
        return;
      }

      container.innerHTML = this.commandHistory.map(item => `
        <div class="voice-history-item">
          <div class="voice-history-icon ${item.success ? 'success' : 'error'}">
            <i class="fas ${item.success ? 'fa-check' : 'fa-times'}"></i>
          </div>
          <div class="voice-history-content">
            <div class="voice-history-command">"${Utils.escapeHtml(item.command)}"</div>
            <div class="voice-history-result">${Utils.escapeHtml(item.result)}</div>
          </div>
          <div class="voice-history-time">${item.time.toLocaleTimeString()}</div>
        </div>
      `).join('');
    },

    clearHistory() {
      this.commandHistory = [];
      this.renderHistory();
      Toast.show('Command history cleared', 'success');
    }
  };

  // ===== Quick Order Functions =====
  const QuickOrder = {
    init(product) {
      QR.currentScannedProduct = product;
      
      // Show quick order section
      document.getElementById('quick-order-section').classList.remove('hidden');
      
      // Populate product summary
      document.getElementById('scanned-product-summary').innerHTML = `
        <div class="scanned-product-icon-large">${Utils.getCategoryIcon(product.category)}</div>
        <div class="scanned-product-details">
          <h4>${Utils.escapeHtml(product.name)}</h4>
          <p>${Utils.formatCurrency(product.price)} · ${product.stock} in stock</p>
        </div>
      `;
      
      // Reset form
      document.getElementById('quick-order-customer').value = '';
      document.getElementById('quick-order-qty').value = 1;
      document.getElementById('quick-order-qty').max = product.stock;
      
      this.updateTotal();
      
      // Scroll to quick order section
      document.getElementById('quick-order-section').scrollIntoView({ behavior: 'smooth' });
    },

    updateTotal() {
      const product = QR.currentScannedProduct;
      if (!product) return;
      
      const qty = parseInt(document.getElementById('quick-order-qty').value) || 1;
      const total = product.price * qty;
      
      document.getElementById('quick-order-price').textContent = Utils.formatCurrency(product.price);
      document.getElementById('quick-order-qty-display').textContent = qty;
      document.getElementById('quick-order-total').textContent = Utils.formatCurrency(total);
    },

    close() {
      document.getElementById('quick-order-section').classList.add('hidden');
      QR.currentScannedProduct = null;
      document.getElementById('btn-create-order-from-scan').disabled = true;
    },

    submit() {
      const product = QR.currentScannedProduct;
      if (!product) return;
      
      const customerName = document.getElementById('quick-order-customer').value.trim();
      const qty = parseInt(document.getElementById('quick-order-qty').value) || 1;
      
      if (!customerName) {
        Toast.show('Please enter customer name', 'warning');
        return;
      }
      
      if (qty > product.stock) {
        Toast.show(`Only ${product.stock} items available`, 'warning');
        return;
      }
      
      const settings = Storage.getSettings();
      const subtotal = product.price * qty;
      const tax = subtotal * settings.taxRate;
      const total = subtotal + tax;
      
      const order = {
        customerName,
        items: [{
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity: qty
        }],
        subtotal,
        tax,
        total
      };
      
      State.addOrder(order);
      this.close();
      
      // Reset scan result
      document.getElementById('scan-result').innerHTML = `
        <div class="empty-state">
          <i class="fas fa-check-circle" style="color:var(--success)"></i>
          <p>Order placed successfully!</p>
          <button class="btn btn-primary mt-3" onclick="UI.switchPage('orders')">
            <i class="fas fa-list"></i> View Orders
          </button>
        </div>
      `;
      
      Toast.show('Order placed successfully!', 'success');
      UI.renderDashboard();
    }
  };

  // ===== Reports =====
  const Reports = {
    generateSales() {
      const from = document.getElementById('report-from').value;
      const to = document.getElementById('report-to').value;
      
      if (!from || !to) {
        Toast.show('Please select date range', 'warning');
        return;
      }
      
      const orders = State.getSalesByDateRange(new Date(from), new Date(to + 'T23:59:59'));
      const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
      const totalItems = orders.reduce((sum, o) => sum + o.items.reduce((s, i) => s + i.quantity, 0), 0);
      
      const container = document.getElementById('sales-report-result');
      container.innerHTML = `
        <div class="report-summary">
          <div class="report-stat">
            <div class="report-stat-value">${orders.length}</div>
            <div class="report-stat-label">Orders</div>
          </div>
          <div class="report-stat">
            <div class="report-stat-value">${Utils.formatCurrency(totalRevenue)}</div>
            <div class="report-stat-label">Revenue</div>
          </div>
          <div class="report-stat">
            <div class="report-stat-value">${totalItems}</div>
            <div class="report-stat-label">Items Sold</div>
          </div>
          <div class="report-stat">
            <div class="report-stat-value">${orders.length > 0 ? Utils.formatCurrency(totalRevenue / orders.length) : '$0.00'}</div>
            <div class="report-stat-label">Avg Order</div>
          </div>
        </div>
      `;
    },

    generateInventory() {
      const lowStock = State.getLowStockProducts();
      const expiring = State.getExpiringProducts();
      const outOfStock = State.products.filter(p => p.stock === 0);
      const totalValue = State.products.reduce((sum, p) => sum + (p.price * p.stock), 0);
      
      const container = document.getElementById('inventory-report-result');
      container.innerHTML = `
        <div class="report-summary">
          <div class="report-stat">
            <div class="report-stat-value">${State.products.length}</div>
            <div class="report-stat-label">Total Products</div>
          </div>
          <div class="report-stat">
            <div class="report-stat-value">${Utils.formatCurrency(totalValue)}</div>
            <div class="report-stat-label">Inventory Value</div>
          </div>
          <div class="report-stat">
            <div class="report-stat-value" style="color:${lowStock.length > 0 ? 'var(--danger)' : 'var(--success)'}">${lowStock.length}</div>
            <div class="report-stat-label">Low Stock</div>
          </div>
          <div class="report-stat">
            <div class="report-stat-value" style="color:${expiring.length > 0 ? 'var(--warning)' : 'var(--success)'}">${expiring.length}</div>
            <div class="report-stat-label">Expiring Soon</div>
          </div>
        </div>
        ${outOfStock.length > 0 ? `
          <div style="margin-top:1rem;padding:1rem;background:rgba(239,68,68,0.1);border-radius:var(--radius)">
            <strong style="color:var(--danger)"><i class="fas fa-exclamation-triangle"></i> Out of Stock:</strong>
            ${outOfStock.map(p => Utils.escapeHtml(p.name)).join(', ')}
          </div>
        ` : ''}
      `;
    },

    exportToCSV(data, filename) {
      const headers = Object.keys(data[0] || {});
      const csv = [
        headers.join(','),
        ...data.map(row => headers.map(h => {
          const val = row[h];
          if (typeof val === 'string' && val.includes(',')) {
            return `"${val}"`;
          }
          return val;
        }).join(','))
      ].join('\n');
      
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    },

    exportProducts() {
      const data = State.products.map(p => ({
        name: p.name,
        category: p.category,
        price: p.price,
        stock: p.stock,
        size: p.size,
        expiry_date: p.expiry_date,
        description: p.description
      }));
      this.exportToCSV(data, `products_${new Date().toISOString().split('T')[0]}.csv`);
      Toast.show('Products exported successfully', 'success');
    },

    exportOrders() {
      const data = State.orders.map(o => ({
        id: o.id,
        customerName: o.customerName,
        total: o.total,
        itemCount: o.items.length,
        createdAt: o.createdAt
      }));
      this.exportToCSV(data, `orders_${new Date().toISOString().split('T')[0]}.csv`);
      Toast.show('Orders exported successfully', 'success');
    },

    exportAll() {
      const data = Storage.exportAll();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `grocery_backup_${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      Toast.show('All data exported successfully', 'success');
    },

    import(file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target.result);
          Storage.importAll(data);
          State.init();
          UI.renderDashboard();
          Toast.show('Data imported successfully', 'success');
          UI.closeModal('modal-import');
        } catch (err) {
          Toast.show('Invalid file format', 'error');
        }
      };
      reader.readAsText(file);
    }
  };

  // ===== App Controller =====
  const App = {
    init() {
      Auth.init();
      State.init();
      this.bindEvents();
      
      // Only initialize app if logged in
      if (Auth.currentUser) {
        UI.switchPage('dashboard');
        Toast.show(`Welcome back, ${Auth.profile?.displayName || Auth.currentUser.username}!`, 'success');
      }
    },

    bindEvents() {
      // Login form
      document.getElementById('login-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('login-username').value.trim();
        const password = document.getElementById('login-password').value;
        const errorEl = document.getElementById('login-error');
        
        const result = Auth.login(username, password);
        if (result.success) {
          errorEl.textContent = '';
          document.getElementById('login-password').value = '';
          UI.switchPage('dashboard');
          Toast.show(`Welcome, ${Auth.profile?.displayName || username}!`, 'success');
        } else {
          errorEl.textContent = result.error;
        }
      });

      // Profile button
      document.getElementById('btn-user-profile')?.addEventListener('click', () => {
        Auth.loadProfileForm();
        UI.openModal('modal-profile');
      });

      // Profile form
      document.getElementById('profile-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const errorEl = document.getElementById('profile-error');
        const successEl = document.getElementById('profile-success');
        
        errorEl.textContent = '';
        successEl.textContent = '';
        
        // Get profile updates
        const updates = {
          displayName: document.getElementById('profile-displayname').value.trim(),
          email: document.getElementById('profile-email').value.trim(),
          phone: document.getElementById('profile-phone').value.trim()
        };
        
        // Handle password change if provided
        const currentPassword = document.getElementById('profile-current-password').value;
        const newPassword = document.getElementById('profile-new-password').value;
        const confirmPassword = document.getElementById('profile-confirm-password').value;
        
        if (newPassword || confirmPassword) {
          if (!currentPassword) {
            errorEl.textContent = 'Please enter your current password to change password';
            return;
          }
          if (newPassword !== confirmPassword) {
            errorEl.textContent = 'New passwords do not match';
            return;
          }
          if (newPassword.length < 6) {
            errorEl.textContent = 'New password must be at least 6 characters';
            return;
          }
          
          const passwordResult = Auth.changePassword(currentPassword, newPassword);
          if (!passwordResult.success) {
            errorEl.textContent = passwordResult.error;
            return;
          }
        }
        
        // Update profile
        Auth.updateProfile(updates);
        successEl.textContent = 'Profile updated successfully!';
        
        // Clear password fields
        document.getElementById('profile-current-password').value = '';
        document.getElementById('profile-new-password').value = '';
        document.getElementById('profile-confirm-password').value = '';
      });

      // Logout button
      document.getElementById('btn-logout')?.addEventListener('click', () => {
        UI.closeModal('modal-profile');
        Auth.logout();
      });
      // Navigation
      document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
          e.preventDefault();
          UI.switchPage(item.dataset.page);
        });
      });

      // Modal close buttons
      document.querySelectorAll('[data-close-modal]').forEach(btn => {
        btn.addEventListener('click', () => UI.closeAllModals());
      });

      // Add product
      document.getElementById('btn-add-product')?.addEventListener('click', () => {
        document.getElementById('form-product').reset();
        document.getElementById('product-id').value = '';
        document.getElementById('modal-product-title').textContent = 'Add Product';
        UI.openModal('modal-product');
      });

      // Product form submit
      document.getElementById('form-product')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const product = {
          name: document.getElementById('product-name').value,
          category: document.getElementById('product-category').value,
          price: parseFloat(document.getElementById('product-price').value),
          stock: parseInt(document.getElementById('product-stock').value),
          size: document.getElementById('product-size').value,
          expiry_date: document.getElementById('product-expiry').value,
          description: document.getElementById('product-description').value
        };

        const id = document.getElementById('product-id').value;
        if (id) {
          State.updateProduct(id, product);
          Toast.show('Product updated successfully', 'success');
        } else {
          State.addProduct(product);
          Toast.show('Product added successfully', 'success');
        }

        UI.closeModal('modal-product');
        UI.renderProducts();
        UI.renderDashboard();
      });

      // Product filters
      document.getElementById('product-search')?.addEventListener('input', () => UI.renderProducts());
      document.getElementById('filter-category')?.addEventListener('change', () => UI.renderProducts());
      document.getElementById('filter-stock')?.addEventListener('change', () => UI.renderProducts());

      // Order filters
      document.getElementById('order-search')?.addEventListener('input', () => UI.renderOrders());
      document.getElementById('order-date-from')?.addEventListener('change', () => UI.renderOrders());
      document.getElementById('order-date-to')?.addEventListener('change', () => UI.renderOrders());

      // Checkout search
      document.getElementById('checkout-search')?.addEventListener('input', () => UI.renderCheckout());

      // Customer name input
      document.getElementById('customer-name')?.addEventListener('input', () => UI.renderCart());

      // Place order
      document.getElementById('btn-place-order')?.addEventListener('click', () => {
        const customerName = document.getElementById('customer-name').value.trim();
        if (!customerName || Cart.getItems().length === 0) return;

        const order = {
          customerName,
          items: Cart.getItems(),
          subtotal: Cart.getSubtotal(),
          tax: Cart.getTax(),
          total: Cart.getTotal()
        };

        State.addOrder(order);
        Cart.clear();
        document.getElementById('customer-name').value = '';
        Toast.show('Order placed successfully!', 'success');
        UI.switchPage('orders');
      });

      // New order button
      document.getElementById('btn-new-order')?.addEventListener('click', () => {
        UI.switchPage('checkout');
      });

      // QR Scanner
      document.getElementById('btn-start-scanner')?.addEventListener('click', () => QR.startScanner());
      document.getElementById('btn-stop-scanner')?.addEventListener('click', () => QR.stopScanner());

      // QR File Upload
      const qrFileInput = document.getElementById('qr-file-input');
      const qrUploadArea = document.getElementById('qr-upload-area');
      
      qrFileInput?.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
          QR.handleFileUpload(e.target.files[0]);
        }
      });
      
      // Drag and drop
      qrUploadArea?.addEventListener('dragover', (e) => {
        e.preventDefault();
        qrUploadArea.classList.add('dragover');
      });
      
      qrUploadArea?.addEventListener('dragleave', () => {
        qrUploadArea.classList.remove('dragover');
      });
      
      qrUploadArea?.addEventListener('drop', (e) => {
        e.preventDefault();
        qrUploadArea.classList.remove('dragover');
        if (e.dataTransfer.files.length > 0) {
          QR.handleFileUpload(e.dataTransfer.files[0]);
        }
      });
      
      qrUploadArea?.addEventListener('click', () => {
        qrFileInput?.click();
      });
      
      document.getElementById('btn-clear-qr-upload')?.addEventListener('click', (e) => {
        e.stopPropagation();
        QR.clearUpload();
      });

      // Create Order from Scan
      document.getElementById('btn-create-order-from-scan')?.addEventListener('click', () => {
        if (QR.currentScannedProduct) {
          QuickOrder.init(QR.currentScannedProduct);
        }
      });

      // Quick Order
      document.getElementById('btn-close-quick-order')?.addEventListener('click', () => QuickOrder.close());
      document.getElementById('quick-order-qty')?.addEventListener('input', () => QuickOrder.updateTotal());
      document.getElementById('btn-submit-quick-order')?.addEventListener('click', () => QuickOrder.submit());

      // Download QR
      document.getElementById('btn-download-qr')?.addEventListener('click', () => {
        const img = document.querySelector('#qr-code-container img');
        if (img) {
          const a = document.createElement('a');
          a.href = img.src;
          a.download = `qr_${Date.now()}.png`;
          a.click();
        }
      });

      // Print Bill
      document.getElementById('btn-download-pdf')?.addEventListener('click', () => App.downloadPDF());
      document.getElementById('btn-print-bill')?.addEventListener('click', () => App.doPrint());

      // Voice Assistant
      document.getElementById('btn-start-voice')?.addEventListener('click', () => VoiceAssistant.toggle());
      document.getElementById('btn-clear-voice-history')?.addEventListener('click', () => VoiceAssistant.clearHistory());
      document.getElementById('toggle-continuous-mode')?.addEventListener('change', (e) => {
        VoiceAssistant.toggleContinuousMode();
        // Update mic button visual state
        const micBtn = document.getElementById('btn-start-voice');
        if (e.target.checked) {
          micBtn?.classList.add('wake-word-active');
        } else {
          micBtn?.classList.remove('wake-word-active');
        }
      });

      // Reports
      document.getElementById('btn-generate-sales')?.addEventListener('click', () => Reports.generateSales());
      document.getElementById('btn-generate-inventory')?.addEventListener('click', () => Reports.generateInventory());
      document.getElementById('btn-export-products')?.addEventListener('click', () => Reports.exportProducts());
      document.getElementById('btn-export-orders')?.addEventListener('click', () => Reports.exportOrders());
      document.getElementById('btn-export-all')?.addEventListener('click', () => Reports.exportAll());

      // Export/Import
      document.getElementById('btn-export')?.addEventListener('click', () => Reports.exportAll());
      document.getElementById('btn-import')?.addEventListener('click', () => UI.openModal('modal-import'));
      document.getElementById('btn-confirm-import')?.addEventListener('click', () => {
        const file = document.getElementById('import-file').files[0];
        if (file) Reports.import(file);
      });

      // Clear data
      document.getElementById('btn-clear-data')?.addEventListener('click', () => {
        if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
          Storage.clearAll();
          State.init();
          UI.renderDashboard();
          Toast.show('All data cleared', 'warning');
        }
      });

      // Chart period
      document.getElementById('chart-period')?.addEventListener('change', () => UI.renderSalesChart());

      // Global search
      document.getElementById('global-search')?.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        if (query.length > 2) {
          // Search and navigate to appropriate page
          const product = State.products.find(p => p.name.toLowerCase().includes(query));
          if (product) {
            document.getElementById('product-search').value = query;
            UI.switchPage('products');
          }
        }
      });

      // Keyboard shortcuts
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') UI.closeAllModals();
      });
    },

    // Public methods for inline event handlers
    editProduct(id) {
      const product = State.getProductById(id);
      if (!product) return;

      document.getElementById('product-id').value = product.id;
      document.getElementById('product-name').value = product.name;
      document.getElementById('product-category').value = product.category || '';
      document.getElementById('product-price').value = product.price;
      document.getElementById('product-stock').value = product.stock;
      document.getElementById('product-size').value = product.size || '';
      document.getElementById('product-expiry').value = product.expiry_date || '';
      document.getElementById('product-description').value = product.description || '';
      document.getElementById('modal-product-title').textContent = 'Edit Product';
      UI.openModal('modal-product');
    },

    deleteProduct(id) {
      if (confirm('Are you sure you want to delete this product?')) {
        State.deleteProduct(id);
        UI.renderProducts();
        UI.renderDashboard();
        Toast.show('Product deleted', 'success');
      }
    },

    showQRCode(id) {
      QR.show(id);
    },

    viewOrder(id) {
      const order = State.getOrderById(id);
      if (!order) return;

      const content = document.getElementById('order-details-content');
      content.innerHTML = `
        <div style="padding:1.25rem">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-bottom:1.5rem">
            <div>
              <label style="color:var(--text-secondary);font-size:0.75rem">Order ID</label>
              <p style="font-weight:600">#${order.id.slice(-6).toUpperCase()}</p>
            </div>
            <div>
              <label style="color:var(--text-secondary);font-size:0.75rem">Date</label>
              <p style="font-weight:600">${Utils.formatDateTime(order.createdAt)}</p>
            </div>
            <div>
              <label style="color:var(--text-secondary);font-size:0.75rem">Customer</label>
              <p style="font-weight:600">${Utils.escapeHtml(order.customerName)}</p>
            </div>
            <div>
              <label style="color:var(--text-secondary);font-size:0.75rem">Status</label>
              <p><span class="badge badge-success">Completed</span></p>
            </div>
          </div>
          <h4 style="margin-bottom:1rem">Order Items</h4>
          <table class="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Qty</th>
                <th>Price</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${order.items.map(item => `
                <tr>
                  <td>${Utils.escapeHtml(item.name)}</td>
                  <td>${item.quantity}</td>
                  <td>${Utils.formatCurrency(item.price)}</td>
                  <td>${Utils.formatCurrency(item.price * item.quantity)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <div style="margin-top:1.5rem;text-align:right">
            <p style="color:var(--text-secondary)">Subtotal: ${Utils.formatCurrency(order.subtotal)}</p>
            <p style="color:var(--text-secondary)">Tax: ${Utils.formatCurrency(order.tax)}</p>
            <p style="font-size:1.25rem;font-weight:700;margin-top:0.5rem">Total: ${Utils.formatCurrency(order.total)}</p>
          </div>
          <div style="margin-top:1.5rem;display:flex;gap:0.75rem;justify-content:flex-end">
            <button class="btn btn-secondary" onclick="App.printBill('${order.id}')">
              <i class="fas fa-receipt"></i> Print Bill
            </button>
          </div>
        </div>
      `;
      UI.openModal('modal-order');
    },

    printBill(orderId) {
      const order = State.getOrderById(orderId);
      if (!order) return;

      const billContent = document.getElementById('print-bill-content');
      const orderIdShort = order.id.slice(-6).toUpperCase();
      const date = Utils.formatDateTime(order.createdAt);
      
      billContent.innerHTML = `
        <div class="bill-container">
          <div class="bill-header">
            <h2>SMART GROCERY</h2>
            <p>123 Main Street, City, State 12345</p>
            <p>Tel: (555) 123-4567</p>
            <p>www.smartgrocery.com</p>
          </div>
          
          <div class="bill-info">
            <div class="bill-info-row">
              <span class="bill-info-label">Order #:</span>
              <span class="bill-info-value">${orderIdShort}</span>
            </div>
            <div class="bill-info-row">
              <span class="bill-info-label">Date:</span>
              <span class="bill-info-value">${date}</span>
            </div>
            <div class="bill-info-row">
              <span class="bill-info-label">Customer:</span>
              <span class="bill-info-value">${Utils.escapeHtml(order.customerName)}</span>
            </div>
            <div class="bill-info-row">
              <span class="bill-info-label">Cashier:</span>
              <span class="bill-info-value">Admin</span>
            </div>
          </div>
          
          <div class="bill-items">
            ${order.items.map(item => `
              <div class="bill-item">
                <span class="bill-item-name">${Utils.escapeHtml(item.name)}</span>
                <span class="bill-item-qty">x${item.quantity}</span>
                <span class="bill-item-price">${Utils.formatCurrency(item.price * item.quantity)}</span>
              </div>
            `).join('')}
          </div>
          
          <div class="bill-totals">
            <div class="bill-total-row">
              <span>Subtotal:</span>
              <span>${Utils.formatCurrency(order.subtotal)}</span>
            </div>
            <div class="bill-total-row">
              <span>Tax (8%):</span>
              <span>${Utils.formatCurrency(order.tax)}</span>
            </div>
            <div class="bill-total-row grand">
              <span>TOTAL:</span>
              <span>${Utils.formatCurrency(order.total)}</span>
            </div>
          </div>
          
          <div class="bill-footer">
            <p>Thank you for shopping with us!</p>
            <p>Please come again</p>
            <div class="bill-barcode">
              <div class="bill-barcode-text">*${orderIdShort}*</div>
              <p style="font-size:0.625rem;margin-top:0.25rem">${order.id}</p>
            </div>
          </div>
        </div>
      `;

      // Store current order for PDF download
      this.currentPrintOrder = order;
      
      UI.closeModal('modal-order');
      UI.openModal('modal-print-bill');
    },

    downloadPDF() {
      const order = this.currentPrintOrder;
      if (!order) return;

      const billContent = document.getElementById('print-bill-content');
      
      // Create a new window for PDF generation
      const printWindow = window.open('', '_blank');
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Bill - Order #${order.id.slice(-6).toUpperCase()}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
              font-family: 'Courier New', monospace; 
              background: white; 
              color: #1e293b;
              padding: 20px;
            }
            .bill-container { max-width: 400px; margin: 0 auto; }
            .bill-header { text-align: center; border-bottom: 2px dashed #ccc; padding-bottom: 15px; margin-bottom: 15px; }
            .bill-header h2 { font-size: 24px; font-weight: bold; margin-bottom: 5px; }
            .bill-header p { font-size: 12px; color: #666; margin: 3px 0; }
            .bill-info { margin-bottom: 15px; }
            .bill-info-row { display: flex; justify-content: space-between; margin-bottom: 5px; font-size: 13px; }
            .bill-info-label { color: #666; }
            .bill-info-value { font-weight: bold; }
            .bill-items { border-top: 1px dashed #ccc; border-bottom: 1px dashed #ccc; padding: 15px 0; margin-bottom: 15px; }
            .bill-item { display: grid; grid-template-columns: 1fr auto auto; gap: 10px; margin-bottom: 8px; font-size: 13px; }
            .bill-item-name { color: #1e293b; }
            .bill-item-qty { color: #666; text-align: center; }
            .bill-item-price { text-align: right; font-weight: bold; }
            .bill-totals { margin-bottom: 15px; }
            .bill-total-row { display: flex; justify-content: space-between; margin-bottom: 5px; font-size: 13px; }
            .bill-total-row.grand { font-size: 16px; font-weight: bold; border-top: 2px solid #1e293b; padding-top: 8px; margin-top: 8px; }
            .bill-footer { text-align: center; padding-top: 15px; border-top: 2px dashed #ccc; }
            .bill-footer p { font-size: 11px; color: #666; margin: 3px 0; }
            .bill-barcode { margin-top: 15px; padding: 10px; background: #f5f5f5; border-radius: 4px; }
            .bill-barcode-text { font-family: 'Libre Barcode 39', monospace; font-size: 32px; letter-spacing: 3px; }
          </style>
        </head>
        <body>
          ${billContent.innerHTML}
        </body>
        </html>
      `);
      printWindow.document.close();
      
      // Wait for content to load then print/save as PDF
      printWindow.onload = function() {
        setTimeout(() => {
          printWindow.print();
        }, 250);
      };
      
      Toast.show('PDF opened in new tab. Use Ctrl+S to save.', 'success');
    },

    doPrint() {
      window.print();
    },

    deleteOrder(id) {
      if (confirm('Are you sure you want to delete this order?')) {
        State.deleteOrder(id);
        UI.renderOrders();
        UI.renderDashboard();
        Toast.show('Order deleted', 'success');
      }
    },

    addToCart(productId) {
      if (Cart.add(productId)) {
        UI.renderCheckout();
        Toast.show('Added to cart', 'success');
      }
    },

    updateCartQty(productId, qty) {
      if (Cart.update(productId, qty)) {
        UI.renderCart();
      }
    },

    removeFromCart(productId) {
      Cart.remove(productId);
      UI.renderCheckout();
    }
  };

  // Expose App to global scope for inline event handlers
  window.App = App;

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => App.init());
  } else {
    App.init();
  }
})();
