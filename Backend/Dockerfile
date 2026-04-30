FROM node:20-alpine

# Install OpenSSL for Prisma
RUN apk add --no-cache openssl

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy source code (excluding .env and node_modules via .dockerignore)
COPY . .

# Generate Prisma client
RUN npx prisma generate

# Build the project
RUN npm run build

# Environment variables - these should be set by your hosting platform
ENV PORT=3000

EXPOSE 3000

CMD ["npm", "run", "start:prod"]