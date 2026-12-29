-- Erst zur öffentlichen Freigabe ausführen.
update public.games
set status = 'published'
where id = 'hangman' and status = 'coming_soon';
