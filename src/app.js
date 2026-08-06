import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { config } from './config/env.js';
import authRoutes from './routes/auth.routes.js';

const app = express();

// ============================================
// MIDDLEWARES GLOBALES
// ============================================

// Parsear JSON en el body de las peticiones
app.use(express.json());

// Parsear cookies (necesario para leer el JWT de las cookies HttpOnly)
app.use(cookieParser());

// Configuración de CORS - Controla qué páginas web pueden usar la API
// En DESARROLLO: acepta cualquier localhost (no importa el puerto)
// En PRODUCCIÓN: solo acepta las URLs que pongas en ALLOWED_ORIGINS del .env
app.use(
  cors({
    origin: (origin, callback) => {
      // Permitir peticiones sin origin (Postman, curl, etc.)
      if (!origin) return callback(null, true);

      // En desarrollo: aceptar cualquier localhost automáticamente
      if (config.nodeEnv === 'development') {
        if (
          origin.startsWith('http://localhost') ||
          origin.startsWith('http://127.0.0.1')
        ) {
          return callback(null, true);
        }
      }

      // En producción: solo aceptar URLs de la lista ALLOWED_ORIGINS
      if (config.allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      callback(new Error(`Origen no permitido por CORS: ${origin}`));
    },
    credentials: true, // Permite el envío de cookies
  })
);

// ============================================
// RUTAS
// ============================================

// Ruta de salud (para verificar que el servidor está corriendo)
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'API de autenticación funcionando correctamente 🚀' });
});

// Rutas de autenticación
app.use('/api/auth', authRoutes);

// ============================================
// MANEJO GLOBAL DE ERRORES
// ============================================
app.use((err, req, res, next) => {
  console.error('Error no manejado:', err.message);
  res.status(500).json({ error: 'Error interno del servidor' });
});

// ============================================
// INICIAR SERVIDOR
// ============================================
app.listen(config.port, () => {
  console.log(`🚀 API de Autenticación corriendo en http://localhost:${config.port}`);
  console.log(`📋 Endpoints disponibles:`);
  console.log(`   POST /api/auth/register  - Registrar usuario`);
  console.log(`   POST /api/auth/login     - Iniciar sesión`);
  console.log(`   POST /api/auth/logout    - Cerrar sesión`);
  console.log(`   GET  /api/auth/me        - Ver perfil`);
  console.log(`   GET  /api/auth/verify    - Verificar sesión`);
  console.log(`   GET  /api/health         - Estado del servidor`);
});
