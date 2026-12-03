FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install packages
RUN npm install

# Copy application files
COPY . .

# Expose port
EXPOSE 3000

# Start command (Bind explicitly to 0.0.0.0 so Docker exposes it)
CMD ["npm", "run", "dev", "--", "-H", "0.0.0.0"]
