// 📊 Prometheus Metrics for Bookstore Application
const client = require('prom-client');

// Create a Registry to register the metrics
const register = new client.Registry();

// Add a default label which can be used to identify metrics
register.setDefaultLabels({
  app: 'bookstore-app'
});

// Enable the collection of default metrics
client.collectDefaultMetrics({ register });

// Custom Metrics
const httpRequestDuration = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10]
});

const httpRequestTotal = new client.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code']
});

const activeConnections = new client.Gauge({
  name: 'active_connections',
  help: 'Number of active connections'
});

const databaseConnections = new client.Gauge({
  name: 'database_connections',
  help: 'Number of database connections'
});

const booksInDatabase = new client.Gauge({
  name: 'books_in_database',
  help: 'Number of books in the database'
});

const registeredUsers = new client.Gauge({
  name: 'registered_users',
  help: 'Number of registered users'
});

const totalOrders = new client.Gauge({
  name: 'total_orders',
  help: 'Total number of orders'
});

const cartOperations = new client.Counter({
  name: 'cart_operations_total',
  help: 'Total number of cart operations',
  labelNames: ['operation', 'status']
});

const userSessions = new client.Gauge({
  name: 'active_user_sessions',
  help: 'Number of active user sessions'
});

// Register all metrics
register.registerMetric(httpRequestDuration);
register.registerMetric(httpRequestTotal);
register.registerMetric(activeConnections);
register.registerMetric(databaseConnections);
register.registerMetric(booksInDatabase);
register.registerMetric(registeredUsers);
register.registerMetric(totalOrders);
register.registerMetric(cartOperations);
register.registerMetric(userSessions);

// Middleware to track HTTP requests
const requestMetrics = (req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = (Date.now() - start) / 1000;
    const route = req.route ? req.route.path : req.path;
    
    httpRequestDuration
      .labels(req.method, route, res.statusCode.toString())
      .observe(duration);
    
    httpRequestTotal
      .labels(req.method, route, res.statusCode.toString())
      .inc();
  });
  
  next();
};

// Function to update application metrics
const updateAppMetrics = async (User, Book, Order) => {
  try {
    // Update database connection status
    const dbState = mongoose.connection.readyState;
    databaseConnections.set(dbState === 1 ? 1 : 0);
    
    // Update counts from database
    const bookCount = await Book.countDocuments();
    booksInDatabase.set(bookCount);
    
    const userCount = await User.countDocuments();
    registeredUsers.set(userCount);
    
    const orderCount = await Order.countDocuments();
    totalOrders.set(orderCount);
    
  } catch (error) {
    console.error('Error updating metrics:', error);
  }
};

// Function to track cart operations
const trackCartOperation = (operation, status) => {
  cartOperations.labels(operation, status).inc();
};

// Function to update active connections
const updateActiveConnections = (count) => {
  activeConnections.set(count);
};

// Function to update user sessions
const updateUserSessions = (count) => {
  userSessions.set(count);
};

module.exports = {
  register,
  requestMetrics,
  updateAppMetrics,
  trackCartOperation,
  updateActiveConnections,
  updateUserSessions
};
