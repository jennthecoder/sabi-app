#!/bin/bash

# Load environment variables from .env.local
if [ -f .env.local ]; then
  export $(grep -v '^#' .env.local | xargs)
fi

DB_HOST="db.liduhbagjeaojoprkkap.supabase.co"
DB_USER="postgres"
DB_NAME="postgres"
DB_PORT="5432"

if [ -z "$SUPABASE_DB_PASSWORD" ]; then
  echo "Error: SUPABASE_DB_PASSWORD not found in .env.local"
  exit 1
fi

export PGPASSWORD=$SUPABASE_DB_PASSWORD

echo "🚀 Starting migrations..."

# Run init schema
echo "Running: 20240126_init_schema.sql"
psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f supabase/migrations/20240126_init_schema.sql

# Run update schema
echo "Running: 20240126_update_schema_onboarding.sql"
psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f supabase/migrations/20240126_update_schema_onboarding.sql

echo "✅ Migrations complete!"
