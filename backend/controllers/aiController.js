/**
 * AI Controller - Bridge between Node.js backend and Python AI services
 * Proxies requests to the AI microservices
 */

const axios = require("axios");

// AI Service URLs
const AI_SERVICES = {
  forecasting: process.env.AI_API_URL || "http://localhost:8000/api/v1",
  pricing: process.env.AI_API_URL || "http://localhost:8000/api/v1",
  recommendations: process.env.AI_API_URL || "http://localhost:8000/api/v1",
  expiry: process.env.AI_API_URL || "http://localhost:8000/api/v1",
  inventory: process.env.AI_API_URL || "http://localhost:8000/api/v1",
  analytics: process.env.AI_API_URL || "http://localhost:8000/api/v1",
  cv: process.env.CV_API_URL || "http://localhost:8001",
  chatbot: process.env.CHATBOT_API_URL || "http://localhost:8002"
};

// Helper function to make AI service requests
const aiRequest = async (service, endpoint, method = "GET", data = null, params = null) => {
  try {
    const url = `${AI_SERVICES[service]}${endpoint}`;
    const config = {
      method,
      url,
      timeout: 30000
    };
    
    if (data) config.data = data;
    if (params) config.params = params;
    
    const response = await axios(config);
    return response.data;
  } catch (error) {
    console.error(`AI Service Error (${service}):`, error.message);
    throw error;
  }
};

// ==================== FORECASTING ====================

exports.getDemandForecast = async (req, res) => {
  try {
    const { productId } = req.params;
    const { days } = req.query;
    
    const result = await aiRequest(
      "forecasting", 
      `/forecasting/product/${productId}?days=${days || 7}`
    );
    
    res.json(result);
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: "Failed to get demand forecast",
      details: error.message 
    });
  }
};

exports.getForecastDashboard = async (req, res) => {
  try {
    const result = await aiRequest("forecasting", "/forecasting/dashboard");
    res.json(result);
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: "Failed to get forecast dashboard" 
    });
  }
};

exports.generateAllForecasts = async (req, res) => {
  try {
    const { daysAhead } = req.body;
    const result = await aiRequest(
      "forecasting", 
      "/forecasting/generate-all",
      "POST",
      { days_ahead: daysAhead || 14 }
    );
    res.json(result);
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: "Failed to generate forecasts" 
    });
  }
};

// ==================== PRICING ====================

exports.getPriceRecommendation = async (req, res) => {
  try {
    const { productId } = req.params;
    const result = await aiRequest("pricing", `/pricing/product/${productId}`);
    res.json(result);
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: "Failed to get price recommendation" 
    });
  }
};

exports.getPricingOpportunities = async (req, res) => {
  try {
    const result = await aiRequest("pricing", "/pricing/opportunities");
    res.json(result);
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: "Failed to get pricing opportunities" 
    });
  }
};

exports.applyPriceChange = async (req, res) => {
  try {
    const { productId } = req.params;
    const { newPrice, reason } = req.body;
    
    const result = await aiRequest(
      "pricing",
      `/pricing/apply/${productId}?new_price=${newPrice}&reason=${reason || "ai_recommended"}`,
      "POST"
    );
    res.json(result);
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: "Failed to apply price change" 
    });
  }
};

// ==================== RECOMMENDATIONS ====================

exports.getProductRecommendations = async (req, res) => {
  try {
    const { productId } = req.params;
    const result = await aiRequest(
      "recommendations",
      "/recommendations/product",
      "POST",
      { product_id: parseInt(productId), limit: 5 }
    );
    res.json(result);
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: "Failed to get recommendations" 
    });
  }
};

exports.getFrequentlyBoughtTogether = async (req, res) => {
  try {
    const { productId } = req.params;
    const result = await aiRequest(
      "recommendations",
      `/recommendations/frequently-bought-together/${productId}`
    );
    res.json(result);
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: "Failed to get frequently bought together" 
    });
  }
};

exports.getTrendingProducts = async (req, res) => {
  try {
    const { category } = req.query;
    const result = await aiRequest(
      "recommendations",
      "/recommendations/trending",
      "GET",
      null,
      { category, limit: 10 }
    );
    res.json(result);
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: "Failed to get trending products" 
    });
  }
};

// ==================== EXPIRY ====================

exports.getExpiryPredictions = async (req, res) => {
  try {
    const { riskLevel } = req.query;
    const result = await aiRequest(
      "expiry",
      "/expiry/predictions",
      "GET",
      null,
      { risk_level: riskLevel }
    );
    res.json(result);
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: "Failed to get expiry predictions" 
    });
  }
};

exports.getExpiryDashboard = async (req, res) => {
  try {
    const result = await aiRequest("expiry", "/expiry/dashboard");
    res.json(result);
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: "Failed to get expiry dashboard" 
    });
  }
};

exports.analyzeAllExpiryRisks = async (req, res) => {
  try {
    const result = await aiRequest("expiry", "/expiry/analyze-all", "POST");
    res.json(result);
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: "Failed to analyze expiry risks" 
    });
  }
};

exports.applyExpiryDiscount = async (req, res) => {
  try {
    const { productId } = req.params;
    const { discountPercent } = req.body;
    
    const result = await aiRequest(
      "expiry",
      `/expiry/apply-discount/${productId}?discount_percent=${discountPercent}`,
      "POST"
    );
    res.json(result);
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: "Failed to apply expiry discount" 
    });
  }
};

// ==================== INVENTORY ====================

exports.getInventorySuggestions = async (req, res) => {
  try {
    const { status } = req.query;
    const result = await aiRequest(
      "inventory",
      "/inventory/suggestions",
      "GET",
      null,
      { status: status || "pending" }
    );
    res.json(result);
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: "Failed to get inventory suggestions" 
    });
  }
};

exports.getInventoryDashboard = async (req, res) => {
  try {
    const result = await aiRequest("inventory", "/inventory/dashboard");
    res.json(result);
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: "Failed to get inventory dashboard" 
    });
  }
};

exports.generateInventorySuggestions = async (req, res) => {
  try {
    const result = await aiRequest("inventory", "/inventory/generate-suggestions", "POST");
    res.json(result);
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: "Failed to generate inventory suggestions" 
    });
  }
};

// ==================== ANALYTICS ====================

exports.getCustomerSegments = async (req, res) => {
  try {
    const result = await aiRequest("analytics", "/analytics/customers/segments");
    res.json(result);
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: "Failed to get customer segments" 
    });
  }
};

exports.getSalesTrends = async (req, res) => {
  try {
    const { period, days } = req.query;
    const result = await aiRequest(
      "analytics",
      "/analytics/sales/trends",
      "GET",
      null,
      { period: period || "daily", days: days || 30 }
    );
    res.json(result);
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: "Failed to get sales trends" 
    });
  }
};

exports.getProductPerformance = async (req, res) => {
  try {
    const { limit } = req.query;
    const result = await aiRequest(
      "analytics",
      "/analytics/products/performance",
      "GET",
      null,
      { limit: limit || 20 }
    );
    res.json(result);
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: "Failed to get product performance" 
    });
  }
};

exports.getAnalyticsDashboard = async (req, res) => {
  try {
    const result = await aiRequest("analytics", "/analytics/dashboard/summary");
    res.json(result);
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: "Failed to get analytics dashboard" 
    });
  }
};

// ==================== CHATBOT ====================

exports.chat = async (req, res) => {
  try {
    const { message, sessionId, customerId } = req.body;
    
    const result = await aiRequest(
      "chatbot",
      "/chat",
      "POST",
      {
        message,
        session_id: sessionId,
        customer_id: customerId
      }
    );
    
    res.json(result);
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: "Failed to process chat message" 
    });
  }
};

exports.getChatIntents = async (req, res) => {
  try {
    const result = await aiRequest("chatbot", "/intents");
    res.json(result);
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: "Failed to get chat intents" 
    });
  }
};

// ==================== AI DASHBOARD ====================

exports.getAIDashboard = async (req, res) => {
  try {
    const result = await aiRequest("forecasting", "/dashboard");
    res.json(result);
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: "Failed to get AI dashboard" 
    });
  }
};
