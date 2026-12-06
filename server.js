const express = require('express');
const path = require('path');
const { readDB } = require('./utils/db');

// Import API route modules
const authRoutes = require('./routes/authRoutes');
const studentRoutes = require('./routes/studentRoutes');
const swapRoutes = require('./routes/swapRoutes');
const skillRoutes = require('./routes/skillRoutes');

const app = express();
const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');

// Initialize JSON database on server start
readDB();

// ============================================================================
// Middleware
// ============================================================================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Simple request logger
app.use((req, res, next) => {
  const timestamp = new Date().toLocaleTimeString();
  console.log(`[${timestamp}] ${req.method} ${req.originalUrl}`);
  next();
});

// ============================================================================
// API Routes
// ============================================================================
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    service: 'SkillSwap – Student Skill Exchange Platform API',
    timestamp: new Date().toISOString()
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/swaps', swapRoutes);
app.use('/api/skills', skillRoutes);

// JSON 404 handler for unknown API routes
app.use('/api', (req, res) => {
  res.status(404).json({ error: `API endpoint not found: ${req.originalUrl}` });
});

// ============================================================================
// Static Files & Clean Page Routes
// ============================================================================
app.use(express.static(PUBLIC_DIR));

const PAGE_ROUTES = {
  '/': 'index.html',
  '/explore': 'explore.html',
  '/profile': 'profile.html',
  '/dashboard': 'dashboard.html',
  '/swap-request': 'swap-request.html',
  '/login': 'login.html',
  '/register': 'register.html'
};

Object.entries(PAGE_ROUTES).forEach(([routePath, fileName]) => {
  app.get(routePath, (req, res) => {
    res.sendFile(path.join(PUBLIC_DIR, fileName));
  });
});

// Fallback for unknown frontend routes
app.use((req, res) => {
  res.status(404).sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

// ============================================================================
// Global Error Handler
// ============================================================================
app.use((err, req, res, next) => {
  console.error('Server Error:', err.stack || err.message);
  if (req.originalUrl.startsWith('/api')) {
    return res.status(500).json({ error: 'Internal server error occurred.' });
  }
  res.status(500).send('Something went wrong on the server. Please try again.');
});

// ============================================================================
// Start Server (Only listen directly when run as main module)
// ============================================================================
if (require.main === module) {
  app.listen(PORT, () => {
    console.log('====================================================');
    console.log(`🎓 SkillSwap Server running at http://localhost:${PORT}`);
    console.log(`📂 Serving static frontend from /public`);
    console.log(`💾 JSON Data Store active at /data/db.json`);
    console.log('====================================================');
  });
}

module.exports = app;
