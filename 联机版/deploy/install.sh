#!/usr/bin/env bash
# Run from the extracted, checksum-verified release on the specified ECS.
set -euo pipefail
cd "$(dirname "$0")"
sha256sum --check --quiet SHA256SUMS
test "$(id -u)" = 0
site=/etc/nginx/sites-available/hexchess
test -f "$site"
node -e "require('./web/football.js').FootballMatch || process.exit(1)"
release="/opt/footballchess/releases/$(sha256sum SHA256SUMS | cut -c1-16)"
install -d "$release"
cp -a web download server.cjs "$release/"
chmod -R a+rX "$release"
if ! test -e /etc/systemd/system/footballchess.service && ss -lntH 'sport = :5187' | grep -q .; then
    echo 'Football port is already occupied'; exit 1
fi
install -m 0644 footballchess.service /etc/systemd/system/footballchess.service
install -m 0600 footballchess.env /etc/footballchess.env
ln -sfn "$release" /opt/footballchess/current.next
mv -Tf /opt/footballchess/current.next /opt/footballchess/current
systemctl daemon-reload
systemctl enable --now footballchess.service
systemctl restart footballchess.service
for n in 1 2 3 4 5; do
    if curl -fsS http://127.0.0.1:5187/health | grep -q football-chess; then break; fi
    sleep 1
done
curl -fsS http://127.0.0.1:5187/health | grep -q football-chess
install -m 0644 footballchess-location.inc /etc/nginx/footballchess-location.inc
install -m 0644 footballchess-download.conf /etc/nginx/conf.d/footballchess-download.conf
backup=$(mktemp /var/backups/footballchess-nginx.XXXXXX)
cp -p "$site" "$backup"
python3 - "$site" <<'PY'
from pathlib import Path
import sys
site=Path(sys.argv[1])
s=site.read_text()
new="include /etc/nginx/footballchess-location.inc;"
anchor="include /etc/nginx/hexchess-upload.inc;"
if new not in s:
    if s.count(anchor)!=1:
        raise SystemExit("The HTTPS site changed. Refusing ambiguous placement.")
    site.write_text(s.replace(anchor,anchor+"\n    "+new))
PY
if ! nginx -t || ! systemctl reload nginx; then
    cp -p "$backup" "$site"; nginx -t && systemctl reload nginx; exit 1
fi
for n in 1 2 3 4 5; do
    if curl -fsS https://47.119.190.111/football/health | grep -q football-chess; then break; fi
    sleep 1
done
curl -fsS https://47.119.190.111/football/health | grep -q football-chess
curl -fsS http://127.0.0.1:5186/health
systemctl show footballchess -p MemoryCurrent -p CPUQuotaPerSecUSec
