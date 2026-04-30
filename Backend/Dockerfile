FROM node:20-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy everything else
COPY . .

# Build the project
RUN npm run build

# Crucial: This environment variable tells Nest to be visible to the network
ENV PORT=3000

EXPOSE 3000

# Use the npm script you just verified
# ... (rest of your Dockerfile)
CMD ["npm", "run", "start:prod"]