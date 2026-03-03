const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const authRoutes    = require('./routes/auth');
const surpriseRoutes = require('./routes/surprise');
const publicRoutes  = require('./routes/public');
const aiRoutes      = require('./routes/ai');

const app = express();

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API Routes
app.use('/api/auth',     authRoutes);
app.use('/api/surprise', surpriseRoutes);
app.use('/api/ai',       aiRoutes);

// Public surprise pages — serves raw HTML (AI) or JSON (manual)
// QR codes point to: BASE_URL/s/:slug  (i.e. port 5000)
app.use('/s', publicRoutes);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'Qwisha server running! 🚀' }));

// Connect to MongoDB and start
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/qwisha')
  .then(() => {
    console.log('✅ Connected to MongoDB');
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`🚀 Qwisha server running on port ${PORT}`);
      console.log(`📱 Surprise pages served at: http://localhost:${PORT}/s/:slug`);
    });
  })
  .catch(err => console.error('❌ MongoDB connection error:', err));
