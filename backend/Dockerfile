FROM node:24-slim
WORKDIR /app/backend

COPY backend/package*.json ./
RUN npm ci

COPY backend/ .
COPY database/ ../database/
RUN npm run build

EXPOSE 3000
CMD ["sh", "-c", "npm run migration:run && node dist/main"]
