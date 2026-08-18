import rateLimit from 'express-rate-limit';

// Limitador de tasa para el endpoint de login
export const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos de ventana
  max: 5, // Límite de 5 intentos por IP
  message: {
    message: 'Demasiados intentos de inicio de sesión. Por favor, inténtelo de nuevo después de 15 minutos.'
  },
  standardHeaders: true, // Devuelve información de límite en los headers `RateLimit-*`
  legacyHeaders: false, // Deshabilita los headers antiguos `X-RateLimit-*`
});
