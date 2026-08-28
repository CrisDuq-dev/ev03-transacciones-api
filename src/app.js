const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const transactionRoutes = require('./routes/transactionRoutes');

const app = express();

// =====================
// Seguridad HTTP (headers)
// =====================
app.use(
  helmet({
    contentSecurityPolicy: false, // API JSON pura, no se sirve HTML
  })
);

// =====================
// CORS — allowlist
// =====================
const defaultOrigins = ['http://localhost:5173', 'http://127.0.0.1:5173'];
const envOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);
const allowedOrigins = envOrigins.length > 0 ? envOrigins : defaultOrigins;

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true); // curl, Postman, etc.
      if (allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error('Origen no permitido por CORS'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// =====================
// Body parsers
// =====================
app.use(express.json({ limit: '32kb' }));
app.use(express.urlencoded({ extended: true, limit: '32kb' }));

// =====================
// Ruta de salud
// =====================
app.get('/', (req, res) => {
  res.json({
    message: 'API EV03 - Transacciones funcionando correctamente',
    version: '1.0.0',
    status: 'OK',
  });
});

// =====================
// Rutas de la API
// =====================
app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionRoutes);

// =====================
// 404
// =====================
app.use((req, res) => {
  res.status(404).json({ message: 'Ruta no encontrada' });
});

// =====================
// Manejo de errores
// =====================
app.use((err, req, res, next) => {
  if (err && err.message === 'Origen no permitido por CORS') {
    return res.status(403).json({ message: 'Origen no permitido' });
  }
  console.error('Error no controlado:', err && err.message ? err.message : err);
  return res.status(500).json({ message: 'Error interno del servidor' });
});

module.exports = app;
