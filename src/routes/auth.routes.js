import { Router } from 'express';
import {
  register,
  login,
  logout,
  getProfile,
  verifySession,
  forgotPassword,
  resetPassword,
} from '../controllers/auth.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { loginRateLimiter } from '../middlewares/rateLimit.middleware.js';

const router = Router();

// ============================================
// RUTAS PÚBLICAS (no requieren autenticación)
// ============================================
router.post('/register', register);   // Registro de nuevos usuarios
router.post('/login', loginRateLimiter, login);         // Inicio de sesión
router.post('/forgot-password', forgotPassword); // Solicitar restablecer contraseña
router.post('/reset-password', resetPassword);   // Restablecer la contraseña con token

// ============================================
// RUTAS PROTEGIDAS (requieren cookie con JWT válido)
// ============================================
router.post('/logout', requireAuth, logout);     // Cerrar sesión
router.get('/me', requireAuth, getProfile);       // Obtener perfil del usuario
router.get('/verify', requireAuth, verifySession); // Verificar si la sesión es válida

export default router;
