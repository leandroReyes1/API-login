import { PrismaClient } from '@prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';

// Prisma 7 requiere un driver adapter para conectarse a MySQL/MariaDB
const adapter = new PrismaMariaDb({
  host: '127.0.0.1',
  port: 4406,
  user: 'root',
  password: 'lean',
  database: 'apilogin',
  connectionLimit: 5,
});

const prisma = new PrismaClient({ adapter });

export default prisma;
