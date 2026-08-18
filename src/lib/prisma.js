import { PrismaClient } from '@prisma/client';


// Instanciamos el cliente de Prisma estándar
// Tomará automáticamente DATABASE_URL del entorno
const prisma = new PrismaClient();

export default prisma;
