alter table public.term_translations add column if not exists hint text;

comment on column public.term_translations.hint is
  'Optional clue shown to an imposter in the language of this term translation.';

-- Use the existing category labels as the initial hints. Each translation can be edited independently.
update public.term_translations as translation
set hint = category.label
from public.category_translations as category
where translation.category_code = category.category_code
  and translation.language_code = category.language_code
  and translation.hint is null;
