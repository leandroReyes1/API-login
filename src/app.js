import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { config } from './config/env.js';
import authRoutes from './routes/auth.routes.js';

const app = express();

// ============================================
// MIDDLEWARES DE SEGURIDAD
// ============================================

// Confiar en el proxy de Nginx para que express-rate-limit funcione correctamente
app.set('trust proxy', 1);

// Proteger cabeceras HTTP
app.use(helmet());

// Límite global: 100 peticiones cada 15 minutos por IP
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100,
  message: { error: 'Demasiadas peticiones desde esta IP, intenta de nuevo en 15 minutos.' }
});
app.use(globalLimiter);

// Límite estricto para inicio de sesión: 5 intentos cada 15 minutos
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { error: 'Demasiados intentos de inicio de sesión, intenta de nuevo en 15 minutos.' }
});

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
app.use('/api/auth/login', loginLimiter); // Aplicar límite estricto solo al login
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
  console.log(`API de Autenticación corriendo en http://localhost:${config.port}`);
  console.log(`Endpoints disponibles:`);
  console.log(`   POST /api/auth/register  - Registrar usuario`);
  console.log(`   POST /api/auth/login     - Iniciar sesión`);
  console.log(`   POST /api/auth/logout    - Cerrar sesión`);
  console.log(`   GET  /api/auth/me        - Ver perfil`);
  console.log(`   GET  /api/auth/verify    - Verificar sesión`);
  console.log(`   GET  /api/health         - Estado del servidor`);
});

// Restart nodemon
