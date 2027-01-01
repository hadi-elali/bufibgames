#!/bin/sh
set -eu

repo=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
quiz_workdir=${TMPDIR:-/tmp}/bufib-shia-quiz-local

case "${1:-start}" in
  start|reset|status|stop) action=${1:-start} ;;
  *) echo "Usage: sh scripts/shia-quiz-local.sh [start|reset|status|stop]" >&2; exit 1 ;;
esac

# Keep the fixture and the quiz migration separate from the legacy catalog migrations.
mkdir -p "$quiz_workdir/supabase/migrations" "$quiz_workdir/supabase/fixtures"
cp "$repo/supabase/fixtures/shia_quiz_config.toml" "$quiz_workdir/supabase/config.toml"
cp "$repo/supabase/fixtures/shia_quiz_local_catalog.sql" "$quiz_workdir/supabase/migrations/20261231000000_local_catalog.sql"
cp "$repo/supabase/fixtures/shia_quiz_v4.sql" "$quiz_workdir/supabase/fixtures/"
cp "$repo/supabase/migrations/20270101000000_create_shia_quiz.sql" "$quiz_workdir/supabase/migrations/"

case "$action" in
  start) exec supabase --workdir "$quiz_workdir" start --exclude realtime,storage-api,imgproxy,inbucket,postgres-meta,studio,edge-runtime,logflare,vector,supavisor ;;
  reset) exec supabase --workdir "$quiz_workdir" db reset --local ;;
  status) exec supabase --workdir "$quiz_workdir" status ;;
  stop) exec supabase --workdir "$quiz_workdir" stop ;;
esac
