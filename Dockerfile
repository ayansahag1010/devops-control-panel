# ─── Build Stage ────────────────────────────────────────────────────────────
FROM node:18-alpine AS builder

WORKDIR /app
COPY backend/package*.json ./backend/
RUN cd backend && npm install --production

# ─── Runtime Stage ──────────────────────────────────────────────────────────
FROM node:18-alpine

LABEL maintainer="devops-panel"
LABEL description="Lightweight DevOps Control Panel"

# Install Docker CLI and kubectl for command execution
RUN apk add --no-cache docker-cli curl \
    && curl -LO "https://dl.k8s.io/release/$(curl -Ls https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl" \
    && chmod +x kubectl && mv kubectl /usr/local/bin/

WORKDIR /app

COPY --from=builder /app/backend/node_modules ./backend/node_modules
COPY backend/ ./backend/
COPY frontend/ ./frontend/

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

# Run with limited memory
CMD ["node", "--max-old-space-size=256", "backend/server.js"]
