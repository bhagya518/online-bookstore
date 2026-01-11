// Health check endpoint for Render
const express = require('express');
const mongoose = require('mongoose');

const app = express();

// Health check endpoint
app.get('/api/health', async (req, res) => {
  try {
    // Check database connection
    const dbState = mongoose.connection.readyState;
    const dbStatus = dbState === 1 ? 'connected' : 'disconnected';
    
    // Check application status
    const status = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      database: {
        status: dbStatus,
        readyState: dbState
      },
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      version: process.env.npm_package_version || '1.0.0'
    };
    
    res.status(200).json(status);
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: error.message
    });
  }
});

// Basic root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Bookstore API is running',
    status: 'healthy',
    endpoints: {
      health: '/api/health',
      books: '/books',
      register: '/register',
      login: '/login',
      orders: '/orders'
    }
  });
});

const PORT = process.env.PORT || 10000;
app.listen(PORT, () => {
  console.log(`Health check server running on port ${PORT}`);
});
