const jwt = require('jsonwebtoken');

/**
 * Middleware de autenticación Bearer JWT.
 * - Exige header Authorization: Bearer <token>
 * - Verifica firma HS256 únicamente
 * - Normaliza req.user a { id, email }
 */
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Token no proporcionado' });
  }

  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    console.error('authMiddleware: JWT_SECRET ausente o demasiado corto (mín. 32 caracteres)');
    return res.status(500).json({ message: 'Error de configuración del servidor' });
  }

  const token = authHeader.slice(7).trim();

  if (!token) {
    return res.status(401).json({ message: 'Token no proporcionado' });
  }

  try {
    const decoded = jwt.verify(token, secret, { algorithms: ['HS256'] });

    const userId = Number(decoded.id);
    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(401).json({ message: 'Token inválido' });
    }

    req.user = {
      id: userId,
      email: typeof decoded.email === 'string' ? decoded.email : undefined,
    };

    next();
  } catch (error) {
    return res.status(401).json({ message: 'Token inválido o expirado' });
  }
};

module.exports = authMiddleware;
