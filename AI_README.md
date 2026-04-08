# AI-Powered Smart Grocery Intelligence Platform

## Overview

This project transforms a basic Grocery Management System into a Next-Generation AI-Powered Smart Grocery Intelligence Platform. The system now includes 8 core AI modules that solve real-world grocery store problems using Artificial Intelligence, Machine Learning, Computer Vision, and Data Analytics.

## AI Modules

### 1. Demand Forecasting
- **Algorithm**: Prophet (Facebook) + Statistical Methods
- **Features**: Historical sales, seasonality, day of week, holidays
- **Output**: 7-day and 30-day demand predictions with confidence intervals
- **API**: `GET /api/ai/forecasting/:productId`

### 2. Dynamic AI Pricing Engine
- **Algorithm**: Multi-factor pricing model with rule-based guardrails
- **Factors**: Demand forecast, stock level, expiry proximity, sales velocity, competitor prices
- **Output**: Optimal price recommendations with expected revenue impact
- **API**: `GET /api/ai/pricing/:productId`

### 3. Smart Product Recommendation System
- **Algorithm**: Association Rules (Apriori) + Collaborative Filtering
- **Data**: Market basket analysis, customer purchase history
- **Output**: "Frequently bought together" and personalized suggestions
- **API**: `GET /api/ai/recommendations/:productId`

### 4. Expiry Risk Prediction
- **Algorithm**: Risk scoring based on multiple factors
- **Features**: Days until expiry, current stock, sales velocity, product category
- **Output**: Risk score (0-100), recommended discount, predicted waste
- **API**: `GET /api/ai/expiry/predictions`

### 5. Intelligent Inventory Optimization
- **Algorithm**: EOQ (Economic Order Quantity) + Safety Stock + ML demand forecast
- **Output**: Reorder points, optimal quantities, stockout risk assessment
- **API**: `GET /api/ai/inventory/suggestions`

### 6. Computer Vision Product Detection
- **Algorithm**: YOLOv8 for object detection
- **Input**: Camera feed or uploaded image
- **Output**: Detected products with confidence scores
- **API**: `POST http://localhost:8001/detect`

### 7. AI Customer Behavior Analytics
- **Techniques**: RFM Analysis (Recency, Frequency, Monetary), Customer Segmentation
- **Output**: Customer segments, churn prediction, lifetime value estimation
- **API**: `GET /api/ai/analytics/customers/segments`

### 8. AI Grocery Chatbot
- **Architecture**: NLP-based intent classification with custom knowledge base
- **Capabilities**: Product search, price queries, availability, recommendations, FAQs
- **API**: `POST /api/ai/chat`

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    CLIENT LAYER                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │  Web App     │  │ AI Dashboard │  │  Mobile (Future) │  │
│  └──────┬───────┘  └──────┬───────┘  └────────┬─────────┘  │
└─────────┼─────────────────┼───────────────────┼────────────┘
          │                 │                   │
          └─────────────────┴───────────────────┘
                            │
┌───────────────────────────▼─────────────────────────────────┐
│                 API GATEWAY (Node.js/Express)                │
│                    Port: 5002                                │
└───────────────────────────┬─────────────────────────────────┘
                            │
          ┌─────────────────┼─────────────────┐
          │                 │                 │
┌─────────▼────────┐ ┌──────▼──────┐ ┌───────▼────────┐
│  Python AI API   │ │  CV Service │ │  Chatbot       │
│  Port: 8000      │ │  Port: 8001 │ │  Port: 8002    │
│  - Forecasting   │ │  - YOLO     │ │  - NLP         │
│  - Pricing       │ │  - Detection│ │  - Chat        │
│  - Analytics     │ │             │ │                │
└─────────┬────────┘ └─────────────┘ └────────────────┘
          │
┌─────────▼───────────────────────────────────────────────────┐
│                      DATA LAYER                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │   MySQL      │  │   Redis      │  │  Model Storage   │  │
│  │  Products    │  │   Cache      │  │                  │  │
│  │  Orders      │  │   Sessions   │  │                  │  │
│  │  AI Tables   │  │              │  │                  │  │
│  └──────────────┘  └──────────────┘  └──────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## Project Structure

```
Smart-Grocery-management-main/
├── backend/                    # Existing Node.js backend
│   ├── controllers/
│   │   └── aiController.js    # AI service proxy
│   ├── routes/
│   │   └── aiRoutes.js        # AI API routes
│   └── server.js              # Updated with AI routes
│
├── ai_services/               # Python AI Microservices
│   ├── api/                   # FastAPI main application
│   │   ├── main.py
│   │   └── routers/           # API endpoints
│   │       ├── forecasting.py
│   │       ├── pricing.py
│   │       ├── recommendations.py
│   │       ├── expiry.py
│   │       ├── inventory.py
│   │       └── analytics.py
│   ├── services/              # AI business logic
│   │   ├── demand_forecasting.py
│   │   ├── dynamic_pricing.py
│   │   ├── recommendations.py
│   │   ├── expiry_risk.py
│   │   ├── inventory_optimizer.py
│   │   └── customer_analytics.py
│   ├── cv_service/            # Computer Vision
│   │   ├── main.py
│   │   └── object_detector.py
│   ├── chatbot/               # NLP Chatbot
│   │   ├── main.py
│   │   └── nlp_engine.py
│   ├── shared/                # Shared utilities
│   │   ├── database.py
│   │   └── cache.py
│   └── ml/                    # Training scripts
│       └── generate_synthetic_data.py
│
├── websocket/                 # Real-time updates
│   ├── server.js
│   └── package.json
│
├── database_schema_ai_extension.sql  # AI tables
├── docker-compose.yml         # Full stack deployment
└── AI_README.md              # This file
```

## Quick Start

### Prerequisites
- Docker and Docker Compose
- Node.js 18+ (for local development)
- Python 3.10+ (for local development)

### Running with Docker Compose

1. **Start all services:**
   ```bash
   docker-compose up -d
   ```

2. **Access the services:**
   - Main App: http://localhost:5002
   - AI Dashboard: http://localhost:3000
   - AI API Docs: http://localhost:8000/docs
   - CV Service: http://localhost:8001
   - Chatbot: http://localhost:8002

3. **Generate synthetic data:**
   ```bash
   cd ai_services
   python ml/generate_synthetic_data.py
   ```

### Running Locally (Development)

1. **Start MySQL and Redis:**
   ```bash
   docker-compose up -d mysql redis
   ```

2. **Install Python dependencies:**
   ```bash
   cd ai_services
   pip install -r requirements.txt
   ```

3. **Start AI API:**
   ```bash
   cd ai_services
   uvicorn api.main:app --reload --port 8000
   ```

4. **Start CV Service:**
   ```bash
   cd ai_services
   python -m uvicorn cv_service.main:app --reload --port 8001
   ```

5. **Start Chatbot:**
   ```bash
   cd ai_services
   python -m uvicorn chatbot.main:app --reload --port 8002
   ```

6. **Start WebSocket:**
   ```bash
   cd websocket
   npm install
   npm start
   ```

7. **Start Node.js Backend:**
   ```bash
   cd backend
   npm install
   npm run dev
   ```

## API Endpoints

### Demand Forecasting
- `GET /api/ai/forecasting/:productId` - Get forecast for a product
- `GET /api/ai/forecasting/dashboard` - Get all forecasts
- `POST /api/ai/forecasting/generate-all` - Generate forecasts for all products

### Dynamic Pricing
- `GET /api/ai/pricing/:productId` - Get price recommendation
- `GET /api/ai/pricing/opportunities` - Get pricing opportunities
- `POST /api/ai/pricing/apply/:productId` - Apply price change

### Recommendations
- `GET /api/ai/recommendations/:productId` - Get product recommendations
- `GET /api/ai/recommendations/frequently-bought/:productId` - Get frequently bought together
- `GET /api/ai/recommendations/trending` - Get trending products

### Expiry Risk
- `GET /api/ai/expiry/predictions` - Get expiry predictions
- `GET /api/ai/expiry/dashboard` - Get expiry dashboard
- `POST /api/ai/expiry/analyze-all` - Analyze all products
- `POST /api/ai/expiry/apply-discount/:productId` - Apply discount

### Inventory
- `GET /api/ai/inventory/suggestions` - Get inventory suggestions
- `GET /api/ai/inventory/dashboard` - Get inventory dashboard
- `POST /api/ai/inventory/generate-suggestions` - Generate suggestions

### Analytics
- `GET /api/ai/analytics/customers/segments` - Get customer segments
- `GET /api/ai/analytics/sales/trends` - Get sales trends
- `GET /api/ai/analytics/products/performance` - Get product performance
- `GET /api/ai/analytics/dashboard` - Get analytics dashboard

### Chatbot
- `POST /api/ai/chat` - Send message to chatbot
- `GET /api/ai/chat/intents` - Get supported intents

## Database Schema

The AI extension adds the following tables:
- `customers` - Customer profiles
- `sales_history` - Historical sales data
- `demand_forecasts` - AI-generated demand predictions
- `pricing_history` - Price change history
- `product_associations` - Market basket analysis
- `expiry_predictions` - Expiry risk predictions
- `inventory_suggestions` - Inventory optimization
- `customer_purchases` - Purchase patterns
- `customer_rfm` - RFM analysis scores
- `churn_predictions` - Churn risk predictions
- `chatbot_conversations` - Chat history
- `model_metrics` - AI model performance tracking

Run the SQL file to set up:
```bash
mysql -u root -p smart_grocery < database_schema_ai_extension.sql
```

## Environment Variables

Create a `.env` file in the project root:

```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=smart_grocery
DB_USER=root
DB_PASSWORD=your_password

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# AI Services
AI_API_URL=http://localhost:8000/api/v1
CV_API_URL=http://localhost:8001
CHATBOT_API_URL=http://localhost:8002
```

## Technologies Used

### Backend
- **Node.js/Express** - Main API gateway
- **Python/FastAPI** - AI microservices
- **MySQL** - Primary database
- **Redis** - Caching and sessions

### AI/ML
- **Prophet** - Time series forecasting
- **scikit-learn** - Machine learning
- **mlxtend** - Association rules
- **YOLOv8** - Computer vision
- **spaCy/NLTK** - Natural language processing

### Infrastructure
- **Docker** - Containerization
- **Docker Compose** - Multi-service orchestration
- **WebSocket** - Real-time updates

## Portfolio Showcase

This project demonstrates:
- **Full-Stack Development** - Node.js + Python + React
- **Machine Learning** - 8 different AI models
- **Microservices Architecture** - Decoupled AI services
- **DevOps** - Docker containerization
- **Real-time Systems** - WebSocket integration
- **Data Engineering** - ETL pipelines, data generation

## License

MIT License - Feel free to use for your portfolio or commercial projects.

## Contributing

This is a portfolio project. Feel free to fork and extend with additional features like:
- Mobile app integration
- Advanced ML models
- Real-time recommendations
- Voice-based ordering
- IoT sensor integration
