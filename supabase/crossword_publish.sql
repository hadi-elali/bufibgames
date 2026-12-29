-- Erst zur öffentlichen Freigabe ausführen. Ohne eigene Einträge sind die App-Rätsel spielbar.
update public.games
set status = 'published'
where id = 'crossword' and status = 'coming_soon';
