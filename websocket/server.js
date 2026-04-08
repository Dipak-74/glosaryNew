/**
 * WebSocket Server for Real-time Updates
 * Handles real-time notifications for inventory, pricing, and expiry alerts
 */

const { Server } = require("socket.io");
const http = require("http");
const redis = require("redis");
require("dotenv").config();

const PORT = process.env.PORT || 5003;
const REDIS_HOST = process.env.REDIS_HOST || "localhost";
const REDIS_PORT = process.env.REDIS_PORT || 6379;

// Create HTTP server
const server = http.createServer();

// Create Socket.IO server
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Redis client for pub/sub
const redisClient = redis.createClient({
  socket: {
    host: REDIS_HOST,
    port: REDIS_PORT
  }
});

const redisSubscriber = redisClient.duplicate();

// Connection handling
io.on("connection", (socket) => {
  console.log(`Client connected: ${socket.id}`);

  // Join rooms based on client type
  socket.on("join", (room) => {
    socket.join(room);
    console.log(`Socket ${socket.id} joined room: ${room}`);
  });

  // Handle inventory updates
  socket.on("inventory:update", (data) => {
    io.to("inventory").emit("inventory:updated", data);
  });

  // Handle price updates
  socket.on("price:update", (data) => {
    io.to("pricing").emit("price:updated", data);
  });

  // Handle expiry alerts
  socket.on("expiry:alert", (data) => {
    io.to("expiry").emit("expiry:alerted", data);
  });

  // Handle new orders
  socket.on("order:new", (data) => {
    io.to("orders").emit("order:created", data);
  });

  // Disconnect handling
  socket.on("disconnect", () => {
    console.log(`Client disconnected: ${socket.id}`);
  });
});

// Subscribe to Redis channels for cross-service communication
async function setupRedisSubscriber() {
  try {
    await redisSubscriber.connect();
    
    // Subscribe to channels
    await redisSubscriber.subscribe("inventory:alerts", (message) => {
      const data = JSON.parse(message);
      io.to("inventory").emit("inventory:alert", data);
    });

    await redisSubscriber.subscribe("pricing:updates", (message) => {
      const data = JSON.parse(message);
      io.to("pricing").emit("pricing:update", data);
    });

    await redisSubscriber.subscribe("expiry:warnings", (message) => {
      const data = JSON.parse(message);
      io.to("expiry").emit("expiry:warning", data);
    });

    console.log("Redis subscriber connected");
  } catch (error) {
    console.error("Redis subscriber error:", error);
  }
}

// Start server
server.listen(PORT, () => {
  console.log(`WebSocket server running on port ${PORT}`);
  setupRedisSubscriber();
});

// Graceful shutdown
process.on("SIGTERM", async () => {
  console.log("SIGTERM received, shutting down gracefully");
  await redisSubscriber.quit();
  await redisClient.quit();
  server.close(() => {
    console.log("Server closed");
    process.exit(0);
  });
});

module.exports = { io, redisClient };
