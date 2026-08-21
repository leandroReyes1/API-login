import nodemailer from 'nodemailer';
import { config } from '../config/env.js';
import dns from 'dns';

// Forzar la resolución de DNS a IPv4 primero, porque Docker a menudo bloquea IPv6
// y causa que Nodemailer se quede "colgado" intentando conectar a los servidores de Gmail
dns.setDefaultResultOrder('ipv4first');

export const sendResetPasswordEmail = async (to, resetToken) => {
  // Configuración del transporte usando variables de entorno
  const transporter = nodemailer.createTransport({
    host: config.smtp.host,
    port: config.smtp.port,
    secure: config.smtp.port == 465, // true para puerto 465, false para otros puertos
    auth: {
      user: config.smtp.user,
      pass: config.smtp.pass,
    },
  });

  // El enlace apuntará al frontend de producción. Si el entorno es development, usará localhost.
  const frontendUrl = config.allowedOrigins[0]; // Tomamos el primer origen permitido como URL principal
  const resetLink = `${frontendUrl}/reset-password.html?token=${resetToken}`;

  const mailOptions = {
    from: `"Soporte AURUM" <${config.smtp.user}>`,
    to,
    subject: 'Recuperación de contraseña',
    html: `
      <h2>Recuperación de contraseña</h2>
      <p>Has solicitado restablecer tu contraseña. Haz clic en el siguiente enlace para crear una nueva:</p>
      <a href="${resetLink}" style="display:inline-block;padding:10px 20px;background-color:#007BFF;color:#fff;text-decoration:none;border-radius:5px;">Restablecer Contraseña</a>
      <p>Si el botón no funciona, copia y pega este enlace en tu navegador:</p>
      <p>${resetLink}</p>
      <p>Este enlace expirará en 15 minutos.</p>
      <p>Si no solicitaste este cambio, ignora este correo.</p>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Correo de recuperación enviado a ${to}`);
  } catch (error) {
    console.error('Error al enviar el correo:', error);
    throw new Error('No se pudo enviar el correo de recuperación');
  }
};
