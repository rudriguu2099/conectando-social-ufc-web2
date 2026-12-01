# Production image: builds the front and serves it from the backend, on a single port.
#   docker build -t conectando-social .
# Needs DATABASE_URL, JWT_SECRET and APP_URL (see backend/.env.example); attachments go to /app/uploads.
FROM node:24-slim AS frontend
WORKDIR /frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ .
RUN npm run build

FROM node:24-slim
RUN apt-get update -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*
WORKDIR /app
ENV NODE_ENV=production FRONTEND_DIR=/app/public
COPY backend/package*.json ./
RUN npm ci
COPY backend/ .
RUN npx prisma generate
COPY --from=frontend /frontend/dist ./public
EXPOSE 3000
CMD ["sh", "-c", "npx prisma migrate deploy && node src/index.ts"]
