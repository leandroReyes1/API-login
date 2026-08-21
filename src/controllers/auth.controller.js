import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import prisma from '../lib/prisma.js';
import { config } from '../config/env.js';
import { sendResetPasswordEmail } from '../lib/email.js';

// ============================================
// REGISTRO DE USUARIO
// POST /api/auth/register
// ============================================
export const register = async (req, res) => {
  const { email, password } = req.body;

  // Validación básica de campos
  if (!email || !password) {
    return res.status(400).json({ error: 'Email y contraseña son requeridos' });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres' });
  }

  try {
    // 1. Verificar si el usuario ya existe en la BD
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'El correo ya está registrado' });
    }

    // 2. Encriptar contraseña con bcrypt (NUNCA guardar en texto plano)
    const hashedPassword = await bcrypt.hash(password, 10);

    // 3. Crear el usuario en MySQL
    const newUser = await prisma.user.create({
      data: { email, password: hashedPassword },
    });

    return res.status(201).json({
      message: 'Usuario registrado con éxito',
      user: { id: newUser.id, email: newUser.email },
    });
  } catch (error) {
    console.error('Error en registro:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// ============================================
// INICIO DE SESIÓN (LOGIN)
// POST /api/auth/login
// ============================================
export const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email y contraseña son requeridos' });
  }

  try {
    // 1. Buscar usuario por email
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    // 2. Comparar contraseña con el hash almacenado
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    // 3. Generar JWT con datos del usuario
    const token = jwt.sign(
      { id: user.id, email: user.email },
      config.jwtSecret,
      { expiresIn: '1d' } // Token válido por 1 día
    );

    // 4. Enviar token dentro de una Cookie HttpOnly segura
    //    - httpOnly: JavaScript del cliente NO puede leer la cookie (protección XSS)
    //    - secure: Solo se envía por HTTPS en producción
    //    - sameSite: Protección contra ataques CSRF
    res.cookie('token', token, {
      httpOnly: true,
      secure: config.nodeEnv === 'production',
      sameSite: 'lax'
      // Al NO poner 'maxAge' ni 'expires', se convierte en una "Session Cookie".
      // Se borrará automáticamente cuando la doctora cierre por completo el navegador.
    });

    return res.json({
      message: 'Inicio de sesión exitoso',
      user: { id: user.id, email: user.email }
      // El token ya se envió seguro en la Cookie HTTP-Only. NO lo enviamos en el JSON.
    });
  } catch (error) {
    console.error('Error en login:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// ============================================
// CERRAR SESIÓN (LOGOUT)
// POST /api/auth/logout
// ============================================
export const logout = (req, res) => {
  // Eliminar la cookie del navegador
  res.clearCookie('token', {
    httpOnly: true,
    secure: config.nodeEnv === 'production',
    sameSite: 'lax',
  });
  return res.json({ message: 'Sesión cerrada correctamente' });
};

// ============================================
// OBTENER PERFIL DEL USUARIO AUTENTICADO
// GET /api/auth/me
// ============================================
export const getProfile = async (req, res) => {
  try {
    // req.user viene del middleware de autenticación
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, email: true, createdAt: true }, // No devolver la contraseña
    });

    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    return res.json({ user });
  } catch (error) {
    console.error('Error al obtener perfil:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// ============================================
// VERIFICAR SI HAY SESIÓN ACTIVA
// GET /api/auth/verify
// ============================================
export const verifySession = (req, res) => {
  // Si llegó hasta aquí, el middleware ya validó el token
  return res.json({
    authenticated: true,
    user: { id: req.user.id, email: req.user.email },
  });
};

// ============================================
// SOLICITAR RECUPERACIÓN DE CONTRASEÑA
// POST /api/auth/forgot-password
// ============================================
export const forgotPassword = async (req, res) => {
  const { email } = req.body;

  console.log(`[DEBUG] Petición de forgot-password recibida para el email: ${email}`);

  if (!email) {
    console.log('[DEBUG] Error: No se proporcionó email');
    return res.status(400).json({ error: 'El email es requerido' });
  }

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      console.log(`[DEBUG] El correo ${email} NO EXISTE en la base de datos. Se omite el envío pero se retorna éxito por seguridad.`);
      // Por seguridad, no decimos si el correo existe o no, damos el mismo mensaje
      return res.json({ message: 'Si el correo existe, se ha enviado un enlace de recuperación' });
    }
    
    console.log(`[DEBUG] El correo ${email} EXISTE. Generando token y enviando correo...`);

    // Generar token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = new Date(Date.now() + 15 * 60 * 1000); // 15 minutos

    // Guardar en la base de datos
    await prisma.user.update({
      where: { email },
      data: { resetToken, resetTokenExpiry },
    });

    // Enviar correo
    await sendResetPasswordEmail(user.email, resetToken);

    return res.json({ message: 'Si el correo existe, se ha enviado un enlace de recuperación' });
  } catch (error) {
    console.error('Error en forgot-password:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
};

// ============================================
// RESTABLECER CONTRASEÑA
// POST /api/auth/reset-password
// ============================================
export const resetPassword = async (req, res) => {
  const { token, newPassword } = req.body;

  if (!token || !newPassword) {
    return res.status(400).json({ error: 'Token y nueva contraseña son requeridos' });
  }

  if (newPassword.length < 6) {
    return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres' });
  }

  try {
    // Buscar usuario con el token válido y que no haya expirado
    const user = await prisma.user.findFirst({
      where: {
        resetToken: token,
        resetTokenExpiry: { gt: new Date() }, // Mayor a la fecha actual
      },
    });

    if (!user) {
      return res.status(400).json({ error: 'Token inválido o expirado' });
    }

    // Encriptar nueva contraseña
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Actualizar usuario y limpiar token
    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        resetToken: null,
        resetTokenExpiry: null,
      },
    });

    return res.json({ message: 'Contraseña restablecida con éxito' });
  } catch (error) {
    console.error('Error en reset-password:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
};
