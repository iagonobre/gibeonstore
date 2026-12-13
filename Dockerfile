FROM node:22-slim

WORKDIR /app
ENV NODE_ENV=production

COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts

COPY src ./src
COPY frontend ./frontend

EXPOSE 3000
CMD ["node", "src/server.js"]
