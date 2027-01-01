-- Im Supabase SQL Editor des Projekts mit dem bestehenden Imposter-Katalog ausführen.
-- Die Umstellung läuft in einer Transaktion und kann erneut ausgeführt werden.
begin;

set local lock_timeout = '10s';

-- Den Zugriff älterer Trigger vor der Datenmigration wiederherstellen.
do $catalog$
begin
  if current_setting('server_version_num')::integer < 150000 then
    raise exception 'Die Kompatibilitäts-Views benötigen PostgreSQL 15 oder neuer.';
  end if;

  if to_regclass('imposter.catalog_versions') is not null then
    return;
  end if;

  create schema if not exists imposter;

  if to_regclass('public.catalog_versions') is null then
    create table public.catalog_versions (
      id smallint primary key default 1 check (id = 1),
      revision bigint not null default 1,
      installation_id uuid not null default gen_random_uuid()
    );
    alter table public.catalog_versions enable row level security;
    revoke all on public.catalog_versions from public, anon, authenticated;
  end if;

  insert into public.catalog_versions (id) values (1) on conflict (id) do nothing;

  create view imposter.catalog_versions with (security_invoker = true) as
    select id, revision, installation_id from public.catalog_versions;

  revoke all on imposter.catalog_versions from public, anon, authenticated;
  grant usage on schema imposter to service_role;
  grant select, update (revision) on public.catalog_versions, imposter.catalog_versions to service_role;
end
$catalog$;

do $migration$
declare
  item record;
  original_kind "char";
  target_kind "char";
begin
  if to_regclass('public.languages') is null then
    raise exception 'Die bestehende Tabelle public.languages fehlt.';
  end if;

  for item in
    select * from (values
      ('categories', 'imposter_categories'),
      ('category_translations', 'imposter_category_translations'),
      ('terms', 'imposter_terms'),
      ('term_translations', 'imposter_term_translations'),
      ('game_settings', 'imposter_defaults')
    ) as names(original_name, target_name)
  loop
    select relkind into original_kind
    from pg_catalog.pg_class
    where oid = to_regclass(format('public.%I', item.original_name));

    select relkind into target_kind
    from pg_catalog.pg_class
    where oid = to_regclass(format('public.%I', item.target_name));

    if target_kind is null and original_kind = 'r' then
      execute format('alter table public.%I rename to %I', item.original_name, item.target_name);
    elsif target_kind = 'r' and (original_kind is null or original_kind = 'v') then
      continue;
    else
      raise exception 'Unerwartetes Schema bei public.% und public.%. Die Umstellung wurde abgebrochen.',
        item.original_name, item.target_name;
    end if;
  end loop;
end
$migration$;

-- Ein Begriff wird über Kategorie und ID referenziert. Einen vorhandenen FK beibehalten.
do $migration$
begin
  if not exists (
    select 1
    from pg_catalog.pg_constraint
    where contype = 'f'
      and conrelid = 'public.imposter_term_translations'::regclass
      and confrelid = 'public.imposter_terms'::regclass
      and conkey = array[
        (select attnum from pg_catalog.pg_attribute
         where attrelid = conrelid and attname = 'category_code'),
        (select attnum from pg_catalog.pg_attribute
         where attrelid = conrelid and attname = 'term_id')
      ]
      and confkey = array[
        (select attnum from pg_catalog.pg_attribute
         where attrelid = confrelid and attname = 'category_code'),
        (select attnum from pg_catalog.pg_attribute
         where attrelid = confrelid and attname = 'id')
      ]
  ) then
    alter table public.imposter_term_translations
      add constraint imposter_term_translations_term_fkey
      foreign key (category_code, term_id)
      references public.imposter_terms (category_code, id);
  end if;

  -- Nur beim erstmaligen Anlegen befüllen. Individuelle und bewusst leere Tipps bleiben erhalten.
  if not exists (
    select 1
    from pg_catalog.pg_attribute
    where attrelid = 'public.imposter_term_translations'::regclass
      and attname = 'hint'
      and not attisdropped
  ) then
    alter table public.imposter_term_translations add column hint text;

    update public.imposter_term_translations as translation
    set hint = category.label
    from public.imposter_category_translations as category
    where category.category_code = translation.category_code
      and category.language_code = translation.language_code;
  end if;
end
$migration$;

comment on column public.imposter_term_translations.hint is
  'Optionaler Imposter-Tipp in der Sprache dieser Begriffsübersetzung.';

-- Gemeinsamer Spielekatalog.
create table if not exists public.games (
  id text primary key check (id ~ '^[a-z][a-z0-9-]{0,63}$'),
  status text not null default 'coming_soon' check (status in ('coming_soon', 'published', 'hidden')),
  sort_order integer not null default 100,
  min_players smallint,
  max_players smallint,
  check (
    (min_players is null and max_players is null)
    or (min_players is not null and max_players is not null and min_players > 0 and max_players >= min_players)
  )
);

create table if not exists public.game_translations (
  game_id text not null references public.games(id) on delete cascade,
  language_code text not null references public.languages(code),
  title text not null check (char_length(btrim(title)) between 1 and 100),
  description text check (char_length(btrim(description)) between 1 and 500),
  primary key (game_id, language_code)
);

create table if not exists public.game_catalog_versions (
  game_id text primary key references public.games(id) on delete cascade,
  revision bigint not null default 1,
  installation_id uuid not null default gen_random_uuid()
);

insert into public.languages (code, name) values
  ('de', 'Deutsch'),
  ('en', 'English'),
  ('ar', 'العربية'),
  ('fa', 'فارسی')
on conflict (code) do nothing;

insert into public.games (id, status, sort_order, min_players, max_players) values
  ('shia-imposter', 'published', 10, 3, 16),
  ('hangman', 'coming_soon', 20, null, null),
  ('quizduell', 'coming_soon', 30, 2, 2),
  ('crossword', 'coming_soon', 40, null, null)
on conflict (id) do nothing;

insert into public.game_translations (game_id, language_code, title, description) values
  ('shia-imposter', 'de', 'Imposter – Shia Edition',
    'Gebt Hinweise zu einem geheimen Begriff und findet heraus, wer ihn nicht kennt.'),
  ('shia-imposter', 'en', 'Imposter – Shia Edition',
    'Give clues about a secret word and figure out who doesn’t know it.'),
  ('shia-imposter', 'ar', 'المتخفّي – النسخة الشيعية',
    'قدّموا تلميحات عن كلمة سرّية واكتشفوا من لا يعرفها.'),
  ('shia-imposter', 'fa', 'نفوذی – نسخهٔ شیعی',
    'دربارهٔ یک واژهٔ مخفی سرنخ بدهید و پیدا کنید چه کسی آن را نمی‌داند.'),
  ('hangman', 'de', 'Hangmann - Shia Edition', null),
  ('hangman', 'en', 'Hangmann - Shia Edition', null),
  ('hangman', 'ar', 'Hangmann - Shia Edition', null),
  ('hangman', 'fa', 'Hangmann - Shia Edition', null),
  ('quizduell', 'de', 'SHIA QUIZ by BufiB', null),
  ('quizduell', 'en', 'SHIA QUIZ by BufiB', null),
  ('quizduell', 'ar', 'SHIA QUIZ by BufiB', null),
  ('quizduell', 'fa', 'SHIA QUIZ by BufiB', null),
  ('crossword', 'de', 'Kreuzworträtsel', null),
  ('crossword', 'en', 'Crossword', null),
  ('crossword', 'ar', 'الكلمات المتقاطعة', null),
  ('crossword', 'fa', 'جدول کلمات متقاطع', null)
on conflict (game_id, language_code) do update
set title = excluded.title
where game_translations.game_id in ('hangman', 'quizduell')
  and game_translations.title is distinct from excluded.title;

insert into public.game_catalog_versions (game_id, revision, installation_id)
select 'shia-imposter', revision, installation_id
from imposter.catalog_versions
where id = 1
on conflict (game_id) do nothing;

insert into public.game_catalog_versions (game_id)
select id from public.games
on conflict (game_id) do nothing;

-- Hangmann - Shia Edition.
create table if not exists public.hangman_words (
  id bigint generated always as identity primary key,
  language_code text not null references public.languages(code),
  word text not null check (char_length(word) between 1 and 64 and word = btrim(word)),
  difficulty smallint not null default 0 check (difficulty between 0 and 2),
  active boolean not null default false,
  unique (language_code, word)
);

-- Quizduell. Eine Frage kann mehrere Antwortoptionen und einen privaten Lösungsschlüssel haben.
create table if not exists public.quiz_questions (
  id bigint generated always as identity primary key,
  difficulty smallint not null default 0 check (difficulty between 0 and 2),
  active boolean not null default false
);

create table if not exists public.quiz_question_translations (
  question_id bigint not null references public.quiz_questions(id) on delete cascade,
  language_code text not null references public.languages(code),
  question text not null check (char_length(btrim(question)) between 1 and 500),
  primary key (question_id, language_code)
);

create table if not exists public.quiz_answers (
  id bigint generated always as identity primary key,
  question_id bigint not null references public.quiz_questions(id) on delete cascade,
  sort_order smallint not null check (sort_order > 0),
  unique (question_id, sort_order),
  unique (question_id, id)
);

create table if not exists public.quiz_answer_translations (
  answer_id bigint not null references public.quiz_answers(id) on delete cascade,
  language_code text not null references public.languages(code),
  answer text not null check (char_length(btrim(answer)) between 1 and 250),
  primary key (answer_id, language_code)
);

create table if not exists public.quiz_answer_keys (
  question_id bigint primary key,
  answer_id bigint not null,
  foreign key (question_id, answer_id)
    references public.quiz_answers(question_id, id) on delete cascade
);

-- Kreuzwort. Die Sprache gilt für das gesamte Raster.
create table if not exists public.crossword_puzzles (
  id bigint generated always as identity primary key,
  language_code text not null references public.languages(code),
  title text not null check (char_length(btrim(title)) between 1 and 100),
  difficulty smallint not null default 0 check (difficulty between 0 and 2),
  active boolean not null default false
);

create table if not exists public.crossword_entries (
  id bigint generated always as identity primary key,
  puzzle_id bigint not null references public.crossword_puzzles(id) on delete cascade,
  row_number smallint not null check (row_number > 0),
  column_number smallint not null check (column_number > 0),
  direction text not null check (direction in ('across', 'down')),
  clue text not null check (char_length(btrim(clue)) between 1 and 500),
  solution text not null check (
    char_length(solution) between 1 and 64 and solution !~ '[[:space:][:cntrl:]]'
  ),
  unique (puzzle_id, row_number, column_number, direction)
);

-- Die Inhaltsrevision wird innerhalb derselben Transaktion wie die Inhaltsänderung erhöht.
create or replace function public.bump_game_catalog_revision()
returns trigger
language plpgsql
set search_path = ''
as $function$
begin
  insert into public.game_catalog_versions as catalog (game_id, revision)
  select id, 2 from public.games where id = tg_argv[0]
  on conflict (game_id) do update set revision = catalog.revision + 1;
  return null;
end
$function$;

revoke all on function public.bump_game_catalog_revision() from public, anon, authenticated;

do $migration$
declare
  item record;
begin
  for item in
    select * from (values
      ('imposter_categories', 'shia-imposter'),
      ('imposter_category_translations', 'shia-imposter'),
      ('imposter_terms', 'shia-imposter'),
      ('imposter_term_translations', 'shia-imposter'),
      ('imposter_defaults', 'shia-imposter'),
      ('hangman_words', 'hangman'),
      ('quiz_questions', 'quizduell'),
      ('quiz_question_translations', 'quizduell'),
      ('quiz_answers', 'quizduell'),
      ('quiz_answer_translations', 'quizduell'),
      ('crossword_puzzles', 'crossword'),
      ('crossword_entries', 'crossword')
    ) as catalogs(table_name, game_id)
  loop
    execute format('drop trigger if exists multi_game_catalog_revision on public.%I', item.table_name);
    execute format(
      'create trigger multi_game_catalog_revision after insert or update or delete or truncate
       on public.%I for each statement execute function public.bump_game_catalog_revision(%L)',
      item.table_name, item.game_id
    );
  end loop;
end
$migration$;

-- Für die App sind veröffentlichte Inhalte lesbar. Die Vorschau zeigt nur ihre Spielekarte.
-- Restriktive Richtlinien greifen auch dann, wenn eine migrierte Tabelle eine ältere Leseregel hat.
do $migration$
declare
  item record;
begin
  for item in
    select * from (values
      ('languages', 'true'),
      ('games', $policy$status in ('published', 'coming_soon')$policy$),
      ('game_translations', 'exists (select 1 from public.games where id = game_translations.game_id)'),
      ('game_catalog_versions',
        $policy$exists (select 1 from public.games where id = game_catalog_versions.game_id and status = 'published')$policy$),
      ('imposter_categories',
        $policy$active and exists (select 1 from public.games where id = 'shia-imposter' and status = 'published')$policy$),
      ('imposter_category_translations',
        'exists (select 1 from public.imposter_categories where code = imposter_category_translations.category_code)'),
      ('imposter_terms',
        'active and exists (select 1 from public.imposter_categories where code = imposter_terms.category_code)'),
      ('imposter_term_translations',
        'exists (
          select 1 from public.imposter_terms as term
          where term.category_code = imposter_term_translations.category_code and term.id = imposter_term_translations.term_id
        )'),
      ('imposter_defaults',
        $policy$exists (select 1 from public.games where id = 'shia-imposter' and status = 'published')$policy$),
      ('hangman_words',
        $policy$active and exists (select 1 from public.games where id = 'hangman' and status = 'published')$policy$),
      ('quiz_questions',
        $policy$active and exists (select 1 from public.games where id = 'quizduell' and status = 'published')$policy$),
      ('quiz_question_translations',
        'exists (select 1 from public.quiz_questions where id = quiz_question_translations.question_id)'),
      ('quiz_answers', 'exists (select 1 from public.quiz_questions where id = quiz_answers.question_id)'),
      ('quiz_answer_translations', 'exists (select 1 from public.quiz_answers where id = quiz_answer_translations.answer_id)'),
      ('crossword_puzzles',
        $policy$active and exists (select 1 from public.games where id = 'crossword' and status = 'published')$policy$),
      ('crossword_entries', 'exists (select 1 from public.crossword_puzzles where id = crossword_entries.puzzle_id)')
    ) as access_rules(table_name, visible_when)
  loop
    execute format('alter table public.%I enable row level security', item.table_name);
    execute format('revoke all on table public.%I from public, anon, authenticated', item.table_name);
    execute format('grant select on table public.%I to anon, authenticated', item.table_name);
    execute format('grant select, insert, update, delete on table public.%I to service_role', item.table_name);

    execute format('drop policy if exists multi_game_read on public.%I', item.table_name);
    execute format('drop policy if exists multi_game_visibility on public.%I', item.table_name);
    execute format(
      'create policy multi_game_read on public.%I for select to anon, authenticated using (true)',
      item.table_name
    );
    execute format(
      'create policy multi_game_visibility on public.%I as restrictive for select to anon, authenticated using (%s)',
      item.table_name, item.visible_when
    );
  end loop;
end
$migration$;

alter table public.quiz_answer_keys enable row level security;
revoke all on table public.quiz_answer_keys from public, anon, authenticated;
grant select, insert, update, delete on table public.quiz_answer_keys to service_role;

-- Die bestehende App liest unter diesen Namen weiter aus denselben Tabellen.
-- security_invoker wendet die Zugriffsrechte der zugreifenden Rolle an.
create or replace view public.categories with (security_invoker = true) as
  select code, icon, sort_order, active from public.imposter_categories;

create or replace view public.category_translations with (security_invoker = true) as
  select category_code, language_code, label, short_label from public.imposter_category_translations;

create or replace view public.terms with (security_invoker = true) as
  select category_code, id, difficulty, sort_order, active from public.imposter_terms;

create or replace view public.term_translations with (security_invoker = true) as
  select category_code, term_id, language_code, word, hint from public.imposter_term_translations;

create or replace view public.game_settings with (security_invoker = true) as
  select id, players, imposters, difficulty, minutes, category_hint, last_chance, ballot from public.imposter_defaults;

revoke all on table public.categories, public.category_translations, public.terms,
  public.term_translations, public.game_settings from public, anon, authenticated;

grant select on table public.categories, public.category_translations, public.terms,
  public.term_translations, public.game_settings to anon, authenticated, service_role;

notify pgrst, 'reload schema';

commit;
