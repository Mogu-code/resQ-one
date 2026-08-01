#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

cd "$ROOT_DIR/services/core-backend"

echo "==> Generating Prisma client"
npm run prisma:generate

echo "==> Applying database migrations"
npm run prisma:migrate:dev -- --name init

echo "==> Seeding demo data (agencies, admin/operator/citizen users, sample resources)"
npm run prisma:seed

echo ""
echo "Migration and seed complete."
echo "Demo accounts:"
echo "  admin@platform.local     / Admin@12345"
echo "  operator@platform.local  / Operator@12345"
echo "  citizen@platform.local   / Citizen@12345"
