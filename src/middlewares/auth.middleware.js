import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';

// ============================================
// MIDDLEWARE DE AUTENTICACIÓN
// Verifica que el usuario tenga un token JWT válido en su cookie.
// Úsalo en cualquier ruta que necesite protección.
// ============================================
export const requireAuth = (req, res, next) => {
  // Extraer el token de las cookies o del header de Authorization
  let token = req.cookies.token;
  
  if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ error: 'No autorizado. Inicia sesión primero.' });
  }

  try {
    // Verificar y decodificar el JWT
    const decoded = jwt.verify(token, config.jwtSecret);

    // Adjuntar los datos del usuario a la petición para usarlos en los controladores
    req.user = decoded;

    next(); // Continuar al siguiente middleware/controlador
  } catch (error) {
    return res.status(401).json({ error: 'Sesión expirada o inválida. Inicia sesión de nuevo.' });
  }
};
