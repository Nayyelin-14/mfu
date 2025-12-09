# =========================
# File: ./runall.sh
# =========================
#!/bin/bash
set -euo pipefail

MODE="${1:-}"

if [ -z "$MODE" ]; then
  echo "❗️ Please specify a mode: dev or prod"
  echo "Usage: ./runall.sh dev | ./runall.sh prod"
  exit 1
fi

# ⏹️ Stop running Docker containers
running_containers=$(docker ps -q)
if [ -n "$running_containers" ]; then
    echo "⏹️ Stopping running Docker containers..."
    echo "$running_containers" | xargs -r docker stop
else
    echo "✅ No running Docker containers to stop."
fi

# 🗑️ Remove all Docker containers
all_containers=$(docker ps -aq)
if [ -n "$all_containers" ]; then
    echo "🗑️ Removing all Docker containers..."
    echo "$all_containers" | xargs -r docker rm
else
    echo "✅ No Docker containers to remove."
fi

echo "🎉 Cleanup complete!"

# 🌐 Create Docker network if not exists
docker network create app-network 2>/dev/null || echo "✅ Docker network 'app-network' already exists"

# 📥 Pull latest code (optional)
git pull || echo "ℹ️ Skip git pull (not a git repo or offline)"

# 📦 Setup Backend environment file
if [ "$MODE" = "dev" ]; then
  echo "📦 Copying .env_docker → Backend/.env"
  cp -f ./elearning/Backend/.env.docker ./elearning/Backend/.env
else
  echo "📦 Copying .env.production → Backend/.env"
  cp -f ./elearning/Backend/.env.production ./elearning/Backend/.env
fi

# 📦 Setup Frontend environment file
if [ "$MODE" = "dev" ]; then
  echo "📦 Copying .env.docker → Frontend/.env"
  cp -f ./elearning/Frontend/.env.docker ./elearning/Frontend/.env
else
  echo "📦 Copying .env.production → Frontend/.env"
  cp -f ./elearning/Frontend/.env.production ./elearning/Frontend/.env
fi

# 🛠 Build Frontend (นอกคอนเทนเนอร์ตามเดิม)
pushd elearning/Frontend >/dev/null
echo "📦 Installing frontend dependencies..."
npm install
if [ "$MODE" = "dev" ]; then
  echo "🛠 Building frontend with dev mode..."
  npm run build -- --mode dev
else
  echo "🛠 Building frontend with production mode..."
  npm run build -- --mode production
fi
popd >/dev/null

# 📄 Copy Nginx config
if [ "$MODE" = "dev" ]; then
  echo "🧩 Copying nginx.dev.conf → default.conf"
  cp -f nginx/nginx.dev.conf nginx/default.conf
else
  echo "🧩 Copying nginx.prod.conf → default.conf"
  cp -f nginx/nginx.prod.conf nginx/default.conf
fi

# 🛑 Shut down old stack (ignore errors)
docker compose down --remove-orphans || true

# 🐳 Start stack
echo "🐳 Starting Docker Compose stack ($MODE)..."
if [ "$MODE" = "dev" ]; then
  # dev: ใช้ compose base + dev override
  docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d --build
else
  # prod-like: ใช้ compose base เท่านั้น
  docker compose up -d --build
fi

# 🔗 Show endpoints
echo
echo "✅ All services started successfully!"
echo "🔗 Frontend:   http://localhost/elearning"
echo "🔗 API:        http://localhost/elearning_api/status"
echo "🔗 phpMyAdmin: http://localhost/db/"
echo
# =========================
# END OF FILE: ./runall.sh
# =========================
