require('dotenv').config();
const express = require('express');
const cors = require('cors');
const errorHandler = require('./middleware/errorHandler');

// Routes
const authRoutes        = require('./routes/auth');
const userRoutes        = require('./routes/users');
const categoryRoutes    = require('./routes/categories');
const productRoutes     = require('./routes/products');
const shiftRoutes       = require('./routes/shifts');
const transactionRoutes = require('./routes/transactions');
const reportRoutes      = require('./routes/reports');

const app = express();

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use('/api/auth',         authRoutes);
app.use('/api/users',        userRoutes);
app.use('/api/categories',   categoryRoutes);
app.use('/api/products',     productRoutes);
app.use('/api/shifts',       shiftRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/reports',      reportRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 404
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Endpoint tidak ditemukan' });
});

// Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV}`);
});

module.exports = app;
