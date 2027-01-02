#!/bin/sh
set -eu

repo=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
quiz_workdir=${TMPDIR:-/tmp}/bufib-shia-quiz-local

case "${1:-start}" in
  start|migrate|reset|status|stop) action=${1:-start} ;;
  *) echo "Usage: sh scripts/shia-quiz-local.sh [start|migrate|reset|status|stop]" >&2; exit 1 ;;
esac

# Load the word bank used by online Imposter along with the quiz fixtures.
mkdir -p "$quiz_workdir/supabase/migrations" "$quiz_workdir/supabase/fixtures"
cp "$repo/supabase/fixtures/shia_quiz_config.toml" "$quiz_workdir/supabase/config.toml"
cp "$repo/supabase/fixtures/shia_quiz_local_catalog.sql" "$quiz_workdir/supabase/migrations/20261231000000_local_catalog.sql"
cp "$repo/supabase/fixtures/shia_quiz_v4.sql" "$quiz_workdir/supabase/fixtures/"
cp "$repo/supabase/migrations/"*_shia_quiz*.sql "$quiz_workdir/supabase/migrations/"
cp "$repo/supabase/migrations/"*_create_word_lists.sql "$repo/supabase/migrations/"*_add_game_accounts_and_rankings.sql "$quiz_workdir/supabase/migrations/"

case "$action" in
  start) exec supabase --workdir "$quiz_workdir" start --exclude realtime,storage-api,imgproxy,inbucket,postgres-meta,studio,edge-runtime,logflare,vector,supavisor ;;
  migrate) exec supabase --workdir "$quiz_workdir" migration up --local --include-all ;;
  reset) exec supabase --workdir "$quiz_workdir" db reset --local ;;
  status) exec supabase --workdir "$quiz_workdir" status ;;
  stop) exec supabase --workdir "$quiz_workdir" stop ;;
esac
