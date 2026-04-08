/**
 * AI Routes - API routes for AI features
 */

const express = require("express");
const router = express.Router();
const aiController = require("../controllers/aiController");

// Forecasting routes
router.get("/forecasting/:productId", aiController.getDemandForecast);
router.get("/forecasting/dashboard", aiController.getForecastDashboard);
router.post("/forecasting/generate-all", aiController.generateAllForecasts);

// Pricing routes
router.get("/pricing/:productId", aiController.getPriceRecommendation);
router.get("/pricing/opportunities", aiController.getPricingOpportunities);
router.post("/pricing/apply/:productId", aiController.applyPriceChange);

// Recommendation routes
router.get("/recommendations/:productId", aiController.getProductRecommendations);
router.get("/recommendations/frequently-bought/:productId", aiController.getFrequentlyBoughtTogether);
router.get("/recommendations/trending", aiController.getTrendingProducts);

// Expiry routes
router.get("/expiry/predictions", aiController.getExpiryPredictions);
router.get("/expiry/dashboard", aiController.getExpiryDashboard);
router.post("/expiry/analyze-all", aiController.analyzeAllExpiryRisks);
router.post("/expiry/apply-discount/:productId", aiController.applyExpiryDiscount);

// Inventory routes
router.get("/inventory/suggestions", aiController.getInventorySuggestions);
router.get("/inventory/dashboard", aiController.getInventoryDashboard);
router.post("/inventory/generate-suggestions", aiController.generateInventorySuggestions);

// Analytics routes
router.get("/analytics/customers/segments", aiController.getCustomerSegments);
router.get("/analytics/sales/trends", aiController.getSalesTrends);
router.get("/analytics/products/performance", aiController.getProductPerformance);
router.get("/analytics/dashboard", aiController.getAnalyticsDashboard);

// Chatbot routes
router.post("/chat", aiController.chat);
router.get("/chat/intents", aiController.getChatIntents);

// AI Dashboard
router.get("/dashboard", aiController.getAIDashboard);

module.exports = router;
