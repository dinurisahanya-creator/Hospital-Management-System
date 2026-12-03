#!/bin/bash
# Manual backup (Git Bash / Linux / Mac). Usage: ./scripts/backup.sh
set -e
mkdir -p backend/backups/manual
FILE="backend/backups/manual/hms_manual_$(date +%Y-%m-%d_%H-%M-%S).dump"
pg_dump -h localhost -p 5432 -U postgres -F c -f "$FILE" hms_db
echo "Backup saved to $FILE"
