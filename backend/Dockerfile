# Use Node.js base image
FROM node:22-alpine

# Install dos2unix to fix line endings
RUN apk add --no-cache dos2unix

# Set working directory
WORKDIR /app

# Copy package.json and install dependencies
COPY package*.json  ./
RUN npm install

# Copy the entire project
COPY . .

# Generate prisma client
RUN npx prisma generate

# Expose port (default NestJS port is 3000)
EXPOSE 3000

# Copy, fix the line ending issue and set permissions for the entrypoint script
COPY entrypoint.sh /entrypoint.sh
RUN dos2unix /entrypoint.sh && chmod +x /entrypoint.sh

# Use the script as the entrypoint
ENTRYPOINT ["/entrypoint.sh"]