require('dotenv').config();
const express = require('express');
const cors = require('cors');
const session = require('express-session');
const app = express();
console.log(process.env.COSMOS_ENDPOINT); 
// Import routes
const authRoutes = require('./routes/authRoutes');
const surveyRoutes = require('./routes/surveyRoutes');
const topicRoutes = require('./routes/topicRoutes');

// Middlewares
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || 'fallback-secret-for-dev-only',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 8 * 60 * 60 * 1000 // 8 hours
  }
}));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/survey', surveyRoutes);
app.use('/api/topic', topicRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok',
    session: !!req.session.user,
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use(require('./middlewares/errorMiddleware'));

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`\n🚀 Server running on http://localhost:${PORT}`);
  console.log(`🔗 Login: POST http://localhost:${PORT}/api/auth/login`);
  console.log(`🔗 Signup: POST http://localhost:${PORT}/api/auth/signup`);
});