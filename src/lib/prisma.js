import { PrismaClient } from '@prisma/client';


// Instanciamos el cliente de Prisma estándar y sobreescribimos la URL
// para asegurar que se conecta al contenedor de Docker sin importar lo que diga el .env local
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'mysql://root:lean@db:3306/clinicaaurum'
    }
  }
});

export default prisma;
