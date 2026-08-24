const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { connectDB } = require('./config/db');
const { errorHandler, notFound } = require('./middleware/errorMiddleware');

// Load environment variables
dotenv.config();

const app = express();

// Body Parser Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS configuration
app.use(
  cors({
    origin: '*',
    credentials: true,
  })
);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'CartMind AI Server is healthy and running',
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/pantry', require('./routes/pantryRoutes'));
app.use('/api/grocery', require('./routes/groceryRoutes'));
app.use('/api/recommendations', require('./routes/recommendationRoutes'));
app.use('/api/recipes', require('./routes/recipeRoutes'));
app.use('/api/spending', require('./routes/spendingRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/seed', require('./routes/seedRoutes'));

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Connect to Database and start server
const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`CartMind AI Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
    console.log(`API URL: http://localhost:${PORT}/api`);
  });
};

startServer();
