const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const BCRYPT_ROUNDS = 12;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    const err = new Error('JWT_SECRET ausente o demasiado corto');
    err.status = 500;
    throw err;
  }
  return secret;
}

function validatePassword(password) {
  if (typeof password !== 'string' || password.length < 8) {
    return 'La contraseña debe tener al menos 8 caracteres';
  }
  if (password.length > 128) {
    return 'La contraseña es demasiado larga';
  }
  return null;
}

// =====================
// REGISTRO
// =====================
const register = async (req, res) => {
  const full_name = typeof req.body.full_name === 'string' ? req.body.full_name.trim() : '';
  const email = normalizeEmail(req.body.email);
  const password = req.body.password;

  if (!full_name || !email || !password) {
    return res.status(400).json({ message: 'Todos los campos son obligatorios' });
  }

  if (full_name.length < 2 || full_name.length > 120) {
    return res.status(400).json({ message: 'El nombre debe tener entre 2 y 120 caracteres' });
  }

  if (!EMAIL_RE.test(email) || email.length > 255) {
    return res.status(400).json({ message: 'El correo electrónico no es válido' });
  }

  const passwordError = validatePassword(password);
  if (passwordError) {
    return res.status(400).json({ message: passwordError });
  }

  let secret;
  try {
    secret = getJwtSecret();
  } catch (err) {
    console.error('Error en registro (config):', err.message);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }

  try {
    const [existing] = await pool.query('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
    if (existing.length > 0) {
      return res.status(409).json({ message: 'El correo ya está registrado' });
    }

    const password_hash = await bcrypt.hash(password, BCRYPT_ROUNDS);

    const [result] = await pool.query(
      'INSERT INTO users (full_name, email, password_hash) VALUES (?, ?, ?)',
      [full_name, email, password_hash]
    );

    return res.status(201).json({
      message: 'Usuario registrado correctamente',
      userId: result.insertId,
    });
  } catch (error) {
    console.error('Error en registro:', error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// =====================
// LOGIN
// =====================
const login = async (req, res) => {
  const email = normalizeEmail(req.body.email);
  const password = req.body.password;

  if (!email || !password) {
    return res.status(400).json({ message: 'Correo y contraseña son obligatorios' });
  }

  try {
    const secret = getJwtSecret();

    const [users] = await pool.query(
      'SELECT id, full_name, email, password_hash FROM users WHERE email = ? LIMIT 1',
      [email]
    );

    if (users.length === 0) {
      // Comparación dummy: evita filtrar por timing si el correo existe o no
      await bcrypt.compare(password, '$2a$12$invalidhashinvalidhashinvalidhashinvalidhashinu');
      return res.status(401).json({ message: 'Credenciales incorrectas' });
    }

    const user = users[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Credenciales incorrectas' });
    }

    const token = jwt.sign({ id: user.id, email: user.email }, secret, {
      algorithm: 'HS256',
      expiresIn: JWT_EXPIRES_IN,
    });

    return res.json({
      message: 'Inicio de sesión exitoso',
      token,
      user: { id: user.id, full_name: user.full_name, email: user.email },
    });
  } catch (error) {
    console.error('Error en login:', error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

module.exports = { register, login };
