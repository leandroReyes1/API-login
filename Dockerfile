FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

# Generar Prisma Client (inyectamos URL dummy solo para que compile)
RUN DATABASE_URL="mysql://dummy" npx prisma generate

EXPOSE 5000

CMD ["npm", "start"]
