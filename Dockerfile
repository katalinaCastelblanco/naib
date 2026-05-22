# Multi-stage build for optimized production image
FROM node:20.2.0-slim as builder

WORKDIR /app

# Install Java and Graphviz (required for PlantUML diagram generation)
RUN apt-get update && \
    apt-get install -y default-jre graphviz && \
    apt-get clean && \
    rm -rf /var/lib/apt/lists/*

# Copy package files
COPY package.json package-lock.json ./

# Install dependencies
RUN npm ci --only=production

# Production stage
FROM node:20.2.0-slim

WORKDIR /app

# Install Java and Graphviz in production image
# Also install fontconfig for better diagram rendering
RUN apt-get update && \
    apt-get install -y default-jre graphviz fontconfig fonts-dejavu-core && \
    apt-get clean && \
    rm -rf /var/lib/apt/lists/* && \
    # Verify GraphViz installation
    dot -V && \
    # Create symlink to ensure dot is in PATH
    ln -sf /usr/bin/dot /usr/local/bin/dot

# Copy node_modules from builder
COPY --from=builder /app/node_modules ./node_modules

# Copy application files
COPY package.json package-lock.json ./
COPY src ./src
COPY static ./static
COPY scripts ./scripts
COPY models ./models

# Copy PlantUML JAR files
COPY plantuml*.jar ./

# IMPORTANT: Copy credentials.json for authentication
# Note: This file contains password hashes and should be secured
COPY credentials.json ./credentials.json

# Create necessary directories with proper permissions
RUN mkdir -p uploads static/diagrams static/downloads java && \
    chmod -R 755 uploads static/diagrams static/downloads java

# Set environment variables for production
ENV NODE_ENV=production \
    USE_HTTPS=false \
    PORT=8080 \
    CREDENTIALS_FILE=/app/credentials.json \
    GRAPHVIZ_DOT=/usr/bin/dot \
    IMAGE_FORMAT=svg \
    PLANTUML_LIMIT_SIZE=8192 \
    LANG=C.UTF-8 \
    LC_ALL=C.UTF-8 \
    JAVA_TOOL_OPTIONS="-Dfile.encoding=UTF-8"

# Expose port
EXPOSE 8080

# Add healthcheck
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD node -e "require('http').get('http://localhost:8080/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Start the application
CMD ["node", "src/server/index.mjs"]
