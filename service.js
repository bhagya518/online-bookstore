const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

// Load environment variables
require('dotenv').config();

// Import metrics
const { 
  register, 
  requestMetrics, 
  updateAppMetrics, 
  trackCartOperation,
  updateActiveConnections 
} = require('./metrics');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// Add metrics middleware
app.use(requestMetrics);

// Track active connections
let activeConnectionsCount = 0;
app.use((req, res, next) => {
  activeConnectionsCount++;
  updateActiveConnections(activeConnectionsCount);
  
  res.on('finish', () => {
    activeConnectionsCount--;
    updateActiveConnections(activeConnectionsCount);
  });
  
  next();
});

/* 🔹 Health Check Endpoint */
app.get('/api/health', async (req, res) => {
  try {
    const dbState = mongoose.connection.readyState;
    const dbStatus = dbState === 1 ? 'connected' : 'disconnected';
    
    res.status(200).json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      database: {
        status: dbStatus,
        readyState: dbState
      },
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      version: process.env.npm_package_version || '1.0.0'
    });
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: error.message
    });
  }
});

/* 🔹 MongoDB Atlas Connection */
const mongoURI = process.env.MONGODB_URI || "mongodb+srv://bhagyashrihiremath11_db_user:TUqb8QkJR8iSEykd@cluster0.zne9yxm.mongodb.net/bookstore?appName=Cluster0";
const PORT = process.env.PORT || 10000;

mongoose.connect(mongoURI)
.then(() => console.log("MongoDB Atlas Connected"))
.catch(err => console.error(err));

/* 🔹 Schemas */
const UserSchema = new mongoose.Schema({
  username: String,
  password: String
});

const BookSchema = new mongoose.Schema({
  title: String,
  price: Number,
  image: String
});

const OrderSchema = new mongoose.Schema({
  username: String,
  items: Array,
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model("User", UserSchema);
const Book = mongoose.model("Book", BookSchema);
const Order = mongoose.model("Order", OrderSchema);

/* ================= AUTH ================= */

// Register
app.post("/register", async (req, res) => {
  const { username, password } = req.body;

  const exists = await User.findOne({ username });
  if (exists) {
    return res.send("User already exists");
  }

  await User.create({ username, password });
  res.send("Registered");
});

// Login
app.post("/login", async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username, password });
  res.send(user ? "success" : "fail");
});

/* ================= BOOKS ================= */

// View Books
app.get("/books", async (req, res) => {
  const books = await Book.find();
  res.json(books);
});

/* ================= ORDERS ================= */

// Place Order
app.post("/order", async (req, res) => {
  const { username, items } = req.body;

  if (!items || items.length === 0) {
    return res.send("Cart empty");
  }

  await Order.create({ username, items });
  res.send("Order placed");
});

// View Orders
app.get("/orders/:username", async (req, res) => {
  const orders = await Order.find({ username: req.params.username });
  res.json(orders);
});

/* ================= METRICS ================= */

// Prometheus metrics endpoint
app.get('/metrics', async (req, res) => {
  try {
    // Update application metrics before serving
    await updateAppMetrics(User, Book, Order);
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
  } catch (error) {
    res.status(500).end(error.message);
  }
});

/* ================= SERVER ================= */

const METRICS_PORT = process.env.METRICS_PORT || 9101;

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`Metrics available at http://localhost:${METRICS_PORT}/metrics`);
});

// Start metrics server on separate port
const metricsApp = express();
metricsApp.get('/metrics', async (req, res) => {
  try {
    await updateAppMetrics(User, Book, Order);
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
  } catch (error) {
    res.status(500).end(error.message);
  }
});

metricsApp.listen(METRICS_PORT, () => {
  console.log(`Metrics server running at http://localhost:${METRICS_PORT}`);
});
