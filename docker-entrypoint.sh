#!/bin/sh
set -e

mkdir -p /app/data /app/public/uploads

# Veritabanı yalnızca ilk kurulumda kopyalanır. Sonrasında canlıdaki kayıtlar
# esastır; repodaki dev.db değişse bile üzerine yazılmaz.
if [ ! -f /app/data/leo.db ]; then
  echo "[entrypoint] Veritabani yok, repodaki kopya yukleniyor"
  cp /seed/dev.db /app/data/leo.db
fi

# Repoya eklenen yeni görseller her açılışta diske eklenir, var olanlar korunur.
cp -rn /seed/uploads/. /app/public/uploads/

exec "$@"
