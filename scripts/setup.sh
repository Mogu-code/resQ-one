#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo "==> Installing shared-types package"
cd "$ROOT_DIR/shared-libs/types"
npm install
npm run build

echo "==> Installing core-backend dependencies"
cd "$ROOT_DIR/services/core-backend"
npm install

if [ ! -f .env ]; then
  echo "==> Creating services/core-backend/.env from .env.example"
  cp .env.example .env
fi

echo "==> Installing web-dashboard dependencies"
cd "$ROOT_DIR/apps/web-dashboard"
npm install

if [ ! -f .env ]; then
  echo "==> Creating apps/web-dashboard/.env from .env.example"
  cp .env.example .env
fi

echo ""
echo "Setup complete."
echo ""
echo "Next steps:"
echo "  1. Start Postgres (docker compose up -d postgres), or point DATABASE_URL at your own instance."
echo "  2. Run scripts/migrate.sh to apply the database schema and seed demo users."
echo "  3. In one terminal: cd services/core-backend && npm run dev"
echo "  4. In another terminal: cd apps/web-dashboard && npm run dev"
echo "  5. Open http://localhost:5173"
