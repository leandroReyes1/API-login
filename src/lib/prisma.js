import { PrismaClient } from '@prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';

// Prisma 7 requiere un driver adapter para conectarse a MySQL/MariaDB
const adapter = new PrismaMariaDb({
  host: process.env.DB_HOST || 'db',
  port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'lean',
  database: process.env.DB_NAME || 'clinicaaurum',
  connectionLimit: 5,
});

const prisma = new PrismaClient({ adapter });

export default prisma;
