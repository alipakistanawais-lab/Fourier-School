#!/usr/bin/env bash
set -euo pipefail

APP_NAME="${APP_NAME:-fourier-frontend}"
BRANCH="${BRANCH:-main}"
DOMAIN="${DOMAIN:-}"
STOP_APP_DURING_DEPLOY="${STOP_APP_DURING_DEPLOY:-1}"
FORCE_RECREATE_PM2="${FORCE_RECREATE_PM2:-1}"
EXPECTED_MARKER='data-nav-version="2026-03-09-responsive-nav-v4"'
EXPECTED_FOOTER_MARKER='data-footer-version="2026-03-11-social-links-v4"'

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"

cd "$PROJECT_DIR"

echo "[1/8] Syncing latest code from origin/$BRANCH"
if [[ -d .git ]]; then
  git fetch --all --prune
  git reset --hard "origin/$BRANCH"
else
  echo "No .git directory found. Skipping git sync (upload/update code manually first)."
fi

echo "[2/8] Preparing app state"
if [[ "$STOP_APP_DURING_DEPLOY" == "1" ]] && pm2 describe "$APP_NAME" >/dev/null 2>&1; then
  echo "Stopping PM2 app $APP_NAME for maintenance window..."
  pm2 stop "$APP_NAME"
fi

echo "[3/8] Cleaning previous build"
rm -rf .next

echo "[4/8] Installing dependencies"
npm install

echo "[5/8] Building Next.js app"
npm run build

echo "[6/8] Verifying markers in source"
grep -n "$EXPECTED_MARKER" src/components/layout/Header.tsx >/dev/null
grep -n "$EXPECTED_FOOTER_MARKER" src/components/layout/Footer.tsx >/dev/null

echo "[7/8] Starting PM2 app: $APP_NAME"
if pm2 describe "$APP_NAME" >/dev/null 2>&1; then
  if [[ "$FORCE_RECREATE_PM2" == "1" ]]; then
    pm2 delete "$APP_NAME"
    pm2 start npm --name "$APP_NAME" -- start
  else
    pm2 restart "$APP_NAME" --update-env
  fi
else
  pm2 start npm --name "$APP_NAME" -- start
fi

pm2 save

echo "[8/8] PM2 status"
pm2 list

echo "[9/9] Optional live verification"
if [[ -n "$DOMAIN" ]]; then
  curl -s "https://$DOMAIN" | tr -d '\n' | grep "$EXPECTED_MARKER" >/dev/null && \
    echo "Live header marker detected on https://$DOMAIN" || \
    echo "Header marker not found on https://$DOMAIN (check nginx/pm2 route)"

  curl -s "https://$DOMAIN" | tr -d '\n' | grep "$EXPECTED_FOOTER_MARKER" >/dev/null && \
    echo "Live footer marker detected on https://$DOMAIN" || \
    echo "Footer marker not found on https://$DOMAIN (old footer bundle still served)"
else
  echo "Set DOMAIN=your-domain.com to auto-verify live marker."
fi

echo "Deploy complete."
