import bcrypt from 'bcryptjs';
import prisma from './src/lib/prisma.js';

async function main() {
  // Leer los datos desde la línea de comandos
  const email = process.argv[2];
  const password = process.argv[3];

  if (!email || !password) {
    console.log("Uso incorrecto. Por favor, ejecuta el comando así:");
    console.log("node create_user.js <correo> <contraseña>");
    process.exit(1);
  }
  try {
    // 1. Encriptar contraseña
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // 2. Crear usuario
    const newUser = await prisma.user.create({
      data: {
        email: email,
        password: hashedPassword
      }
    });

    console.log("Usuario creado exitosamente:", newUser.email);
  } catch (error) {
    if (error.code === 'P2002') {
      console.log("Error: Ese correo ya está registrado en la base de datos.");
    } else {
      console.error("Error al crear usuario:", error);
    }
  } finally {
    await prisma.$disconnect();
  }
}

main();
