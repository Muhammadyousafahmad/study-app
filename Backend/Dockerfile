# 1. Use an official Node.js image
FROM node:20-alpine

# 2. Create app directory inside the container
WORKDIR /app

# 3. Copy package files and install dependencies
COPY package*.json ./
RUN npm install

# 4. Copy the rest of your backend code
COPY . .

# 5. Build the NestJS app
RUN npm run build

# 6. Expose the port (NestJS defaults to 3000)
EXPOSE 3000

# 7. Start the application
CMD ["npm", "run", "start:prod"]