import { PrismaClient } from '@prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';

const adapter = new PrismaMariaDb(process.env.DATABASE_URL.replace(/^mysql:\/\//, 'mariadb://'));
const prisma = new PrismaClient({ adapter });

export default prisma;
