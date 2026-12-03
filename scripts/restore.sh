#!/bin/bash
# Restore a backup. Usage: ./scripts/restore.sh backend/backups/daily/<file>.dump
set -e
if [ -z "$1" ]; then echo "Usage: $0 <backup-file.dump>"; exit 1; fi
pg_restore -h localhost -p 5432 -U postgres -d hms_db --clean --if-exists "$1"
echo "Restore complete."
