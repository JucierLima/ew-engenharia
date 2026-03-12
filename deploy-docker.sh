#!/bin/bash
set -e

echo "Docker Production Deploy"

# Build Frontend
cd frontend
npm install
npm run build
cd ..

# Copy .env
cp .env.example .env  # Fill first!

# Docker
docker compose down -v
docker compose build
docker compose up -d

# Logs
docker compose logs -f
