import { Router } from 'express';
import {
  register,
  login,
  logout,
  getProfile,
  verifySession,
} from '../controllers/auth.controller.js';
import { requireAuth } from '../middlewares/auth.middleware.js';

const router = Router();

// ============================================
// RUTAS PÚBLICAS (no requieren autenticación)
// ============================================
router.post('/register', register);   // Registro de nuevos usuarios
router.post('/login', login);         // Inicio de sesión

// ============================================
// RUTAS PROTEGIDAS (requieren cookie con JWT válido)
// ============================================
router.post('/logout', requireAuth, logout);     // Cerrar sesión
router.get('/me', requireAuth, getProfile);       // Obtener perfil del usuario
router.get('/verify', requireAuth, verifySession); // Verificar si la sesión es válida

export default router;
