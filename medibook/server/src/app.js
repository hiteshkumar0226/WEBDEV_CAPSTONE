require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const authRoutes = require('./routes/authRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const adminRoutes = require('./routes/adminRoutes');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();

// ---------- Global middleware ----------
app.use(helmet());

// CLIENT_URL can hold several comma-separated origins.
// On Netlify, the site's own URLs (URL, DEPLOY_PRIME_URL) are allowed automatically.
const allowedOrigins = [
  ...(process.env.CLIENT_URL || 'http://localhost:5173').split(','),
  process.env.URL,
  process.env.DEPLOY_PRIME_URL,
]
  .filter(Boolean)
  .map((o) => o.trim().replace(/\/$/, ''));

app.use(
  cors({
    origin(origin, cb) {
      // Allow tools like Postman/curl (no origin) and whitelisted frontends
      if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        return cb(null, true);
      }
      return cb(new Error(`CORS: origin ${origin} not allowed`));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== 'production') app.use(morgan('dev'));

// ---------- Health check ----------
app.get('/', (req, res) => {
  res.json({ success: true, message: 'MediBook API is running', version: '1.0.0' });
});
app.get('/api/health', (req, res) => {
  res.json({ success: true, status: 'ok', time: new Date().toISOString() });
});

// ---------- Routes ----------
app.use('/api/auth', authRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/admin', adminRoutes);

// ---------- Errors ----------
app.use(notFound);
app.use(errorHandler);

module.exports = app;
