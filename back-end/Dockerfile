FROM node:22-alpine
WORKDIR /app
RUN apk add --no-cache openssl weasyprint font-liberation font-dejavu
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx prisma generate
EXPOSE 3000
CMD ["sh", "-c", "npx prisma migrate deploy && exec npm run dev"]
