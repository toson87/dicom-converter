#!/usr/bin/env bash
# One-shot build + deploy for the DICOM Converter static site.
# Usage:  ./deploy.sh
set -euo pipefail

HERE="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$HERE"

echo "==> Building production bundle..."
npm run build

echo "==> Installing nginx config (if changed)..."
if ! sudo cmp -s nginx/dicom-converter.conf /etc/nginx/sites-available/dicom-converter; then
  sudo cp nginx/dicom-converter.conf /etc/nginx/sites-available/dicom-converter
  sudo ln -sf /etc/nginx/sites-available/dicom-converter /etc/nginx/sites-enabled/dicom-converter
  echo "    nginx config updated"
fi

echo "==> Syncing build to /var/www/dicom-converter..."
sudo mkdir -p /var/www/dicom-converter
sudo rm -rf /var/www/dicom-converter/assets /var/www/dicom-converter/index.html /var/www/dicom-converter/favicon.svg
sudo cp -r dist/. /var/www/dicom-converter/
sudo chown -R www-data:www-data /var/www/dicom-converter

echo "==> Validating and reloading nginx..."
sudo nginx -t
sudo systemctl reload nginx

echo "==> Deployed. Hitting http://localhost/ for a sanity check..."
curl -sS -o /dev/null -w 'HTTP %{http_code} in %{time_total}s\n' http://localhost/
