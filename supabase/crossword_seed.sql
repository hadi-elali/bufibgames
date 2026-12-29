-- Kreuzworträtsel auf Deutsch, Englisch, Arabisch und Farsi.
-- Voraussetzung: supabase/multi_game_catalog.sql. Die Freigabe erfolgt separat.
begin;

-- Pro Sprache und Titel nur einmal importieren. Auch Entwürfe bleiben erhalten.
lock table public.crossword_puzzles in share row exclusive mode;

do $seed$
declare
  puzzle jsonb;
  new_puzzle_id bigint;
begin
  for puzzle in select value from jsonb_array_elements($puzzles$
[
  {"language":"de","title":"Wallfahrtsorte","difficulty":0,"entries":[
    [1,1,"across","NADSCHAF","In dieser irakischen Stadt liegt der Schrein von Imam Ali."],
    [1,4,"down","SAMARRA","Hier steht der Schrein von Imam al-Hadi und Imam al-Askari."],
    [3,2,"across","QOM","In dieser iranischen Stadt liegt der Schrein von Fatima Masuma."],
    [4,8,"down","BAGDAD","Hauptstadt des Irak, zu der das Viertel al-Kazimiyya gehört."],
    [5,2,"across","KARBALA","Irakische Stadt mit dem Schrein von Imam Husain."],
    [7,1,"across","KUFA","Imam Ali wurde in der großen Moschee dieser Stadt angegriffen."],
    [9,1,"across","MASCHHAD","Iranische Stadt mit dem Schrein von Imam Reza."]
  ]},
  {"language":"de","title":"Rund um Aschura","difficulty":1,"entries":[
    [1,3,"across","ARBAEEN","Gedenktag am 20. Safar, vierzig Tage nach dem Martyrium von Imam Husain."],
    [1,7,"down","EUPHRAT","Fluss in der Nähe von Karbala, auf Arabisch al-Furat."],
    [2,1,"down","SAFAR","Monat im islamischen Kalender, der auf Muharram folgt."],
    [3,1,"across","ABBAS","Halbbruder und Fahnenträger von Imam Husain."],
    [3,4,"down","ASCHURA","Gedenktag am zehnten Tag des islamischen Monats Muharram."],
    [3,9,"down","ZAINAB","Schwester von Imam Husain, die Karbala überlebte."],
    [6,4,"across","HUSAIN","Vorname des dritten Imams der Zwölfer-Schia."],
    [9,1,"across","MUHARRAM","Erster Monat des islamischen Kalenders."]
  ]},
  {"language":"de","title":"Gebet und Moschee","difficulty":0,"entries":[
    [1,2,"down","KORAN","Die heilige Schrift des Islams."],
    [1,6,"down","GEBETSTEPPICH","Kleine Unterlage, auf der viele Muslime beten."],
    [2,1,"across","MOSCHEE","Gebäude, in dem Muslime gemeinsam beten."],
    [2,9,"down","MINARETT","Turm, der zu einer Moschee gehört."],
    [6,3,"across","FADSCHR","Arabischer Name des Pflichtgebets bei der Morgendämmerung."],
    [8,1,"across","BITTGEBET","Deutsches Wort für eine Dua, mit der man sich an Gott wendet."],
    [11,5,"across","KIBLA","Gebetsrichtung zur Kaaba in Mekka."],
    [13,4,"across","ADHAN","Arabisches Wort für den Ruf zum rituellen Gebet."]
  ]},
  {"language":"de","title":"Rund um Ramadan","difficulty":0,"entries":[
    [1,4,"across","FASTEN","Tagsüber im Ramadan auf Essen und Trinken verzichten."],
    [1,4,"down","FEST","Oberbegriff für die Feier am Ende des Ramadan."],
    [1,6,"down","SCHAWWAL","Islamischer Monat, der auf Ramadan folgt."],
    [2,1,"down","NEUMOND","Mondphase, nach der die erste sichtbare Sichel erscheint."],
    [3,4,"across","SUHUR","Arabischer Name der Mahlzeit vor der Morgendämmerung im Ramadan."],
    [3,8,"down","RAMADAN","Neunter Monat des islamischen Kalenders."],
    [6,4,"down","IFTAR","Arabisches Wort für das Fastenbrechen am Abend."],
    [8,1,"across","DATTEL","Süße Frucht der Palme, mit der viele ihr Fasten brechen."]
  ]},
  {"language":"de","title":"Stationen der Hadsch","difficulty":1,"entries":[
    [1,6,"across","IHRAM","Ritueller Weihezustand für Hadsch und Umra."],
    [1,9,"down","ARAFAT","Ebene, auf der sich Pilger am neunten Tag des Pilgermonats versammeln."],
    [2,3,"down","ZAMZAM","Name des Brunnens in der Großen Moschee von Mekka."],
    [2,5,"down","SAFA","Hügel, an dem der rituelle Weg nach Marwa beginnt."],
    [3,2,"across","TAWAF","Siebenmaliges Umrunden der Kaaba."],
    [4,7,"down","MINA","Tal nahe Mekka, das während der Hadsch für seine Zeltstadt bekannt ist."],
    [5,1,"across","MUZDALIFA","Station zwischen Arafat und Mina."],
    [7,3,"across","MEKKA","Stadt, in der die Kaaba steht."]
  ]},
  {"language":"de","title":"Titel der Imame","difficulty":2,"entries":[
    [1,8,"down","SADIQ","Beiname des sechsten Imams, der „der Wahrhaftige“ bedeutet."],
    [2,4,"down","DSCHAWAD","Beiname des neunten Imams, der „der Großzügige“ bedeutet."],
    [3,1,"across","SADSCHAD","Beiname des vierten Imams, der auf häufige Niederwerfungen verweist."],
    [3,6,"down","HADI","Beiname des zehnten Imams, der „der Rechtleitende“ bedeutet."],
    [5,1,"down","KAZIM","Beiname von Musa, dem siebten Imam."],
    [6,3,"across","BAQIR","Beiname Muhammads, des fünften Imams."],
    [6,7,"down","REZA","Persische Form des Beinamens des achten Imams."],
    [9,1,"across","MAHDI","Beiname des zwölften Imams, der „der Rechtgeleitete“ bedeutet."]
  ]},
  {"language":"en","title":"Pilgrimage cities","difficulty":0,"entries":[
    [1,2,"across","QOM","Iranian city home to the shrine of Fatima Masuma."],
    [1,4,"down","MASHHAD","Iranian city where the shrine of Imam Reza stands."],
    [1,6,"down","KUFA","Imam Ali was attacked in the Great Mosque of this city."],
    [3,2,"down","SAMARRA","City home to the shrine of Imam al-Hadi and Imam al-Askari."],
    [4,1,"across","BAGHDAD","Capital of Iraq, which includes the district of al-Kadhimiya."],
    [6,1,"across","NAJAF","Iraqi city where Imam Ali’s shrine is located."],
    [9,1,"across","KARBALA","Iraqi city where the shrine of Imam Husayn stands."]
  ]},
  {"language":"en","title":"Remembering Ashura","difficulty":1,"entries":[
    [1,3,"across","ARBAEEN","Commemoration on 20 Safar, forty days after Imam Husayn’s martyrdom."],
    [1,6,"down","ABBAS","Half-brother and standard-bearer of Imam Husayn."],
    [3,2,"down","MUHARRAM","First month of the Islamic calendar."],
    [4,1,"across","EUPHRATES","River near Karbala, known in Arabic as al-Furat."],
    [4,4,"down","HUSAYN","Given name of the third Imam in Twelver Shia Islam."],
    [4,9,"down","SAFAR","Month of the Islamic calendar immediately after Muharram."],
    [7,4,"across","ASHURA","Day of remembrance on the tenth of Muharram."],
    [9,1,"across","ZAYNAB","Sister of Imam Husayn who survived Karbala."]
  ]},
  {"language":"en","title":"Prayer and the mosque","difficulty":0,"entries":[
    [1,2,"across","MOSQUE","Building where Muslims gather to pray."],
    [1,4,"down","SUPPLICATION","English word for a prayer asking God for help or guidance."],
    [4,8,"down","PRAYERMAT","Small rug that many Muslims use for prayer."],
    [5,1,"across","QIBLA","Direction Muslims face during ritual prayer."],
    [5,1,"down","QURAN","The sacred scripture of Islam."],
    [8,1,"across","ADHAN","Arabic name for the call to ritual prayer."],
    [9,6,"down","FAJR","Arabic name for the dawn prayer."],
    [12,2,"across","MINARET","Tower associated with a mosque."]
  ]},
  {"language":"en","title":"Ramadan traditions","difficulty":0,"entries":[
    [1,2,"across","SUHOOR","Meal before dawn during Ramadan."],
    [1,2,"down","SHAWWAL","Islamic month that follows Ramadan."],
    [3,1,"across","FASTING","Abstaining from food and drink during daylight in Ramadan."],
    [3,5,"down","IFTAR","Evening meal to break the Ramadan fast."],
    [5,7,"down","NEWMOON","Lunar phase that comes just before the first visible crescent."],
    [6,4,"across","DATE","Sweet palm fruit that many people eat to break their fast."],
    [8,1,"down","FITR","Complete the name of the festival at the end of Ramadan: Eid al-…"],
    [11,1,"across","RAMADAN","Ninth month of the Islamic calendar."]
  ]},
  {"language":"en","title":"Stops along the Hajj","difficulty":1,"entries":[
    [1,5,"down","MUZDALIFAH","Pilgrimage stop between Arafat and Mina."],
    [2,3,"down","TAWAF","Ritual of circling the Kaaba seven times."],
    [3,2,"across","ZAMZAM","Name of the well in the Grand Mosque of Mecca."],
    [3,7,"down","MECCA","City where the Kaaba stands."],
    [5,2,"across","SAFA","Hill where the ritual walk to Marwah begins."],
    [6,1,"down","IHRAM","State of ritual consecration for Hajj and Umrah."],
    [7,4,"across","MINA","Valley near Mecca known for its tent city during Hajj."],
    [9,1,"across","ARAFAT","Plain where pilgrims gather on the ninth day of the pilgrimage month."]
  ]},
  {"language":"en","title":"Titles of the Imams","difficulty":2,"entries":[
    [1,3,"down","SAJJAD","Title of the fourth Imam that refers to frequent prostration."],
    [1,5,"down","BAQIR","Title of Muhammad, the fifth Imam."],
    [2,2,"across","JAWAD","Title of the ninth Imam that means ‘the generous’."],
    [3,1,"down","KADHIM","Title of Musa, the seventh Imam."],
    [4,8,"down","SADIQ","Title of the sixth Imam that means ‘the truthful’."],
    [5,5,"across","REZA","Persian form of the title of the eighth Imam."],
    [6,1,"across","HADI","Title of the tenth Imam that means ‘the guide’."],
    [8,1,"across","MAHDI","Title of the twelfth Imam that means ‘the rightly guided’."]
  ]},
  {"language":"ar","title":"مدن الزيارة","difficulty":0,"entries":[
    [1,3,"across","قم","مدينة إيرانية فيها مرقد السيدة فاطمة المعصومة."],
    [1,4,"down","مشهد","مدينة إيرانية يقع فيها مرقد الإمام الرضا."],
    [2,2,"down","كربلاء","مدينة عراقية يقع فيها مرقد الإمام الحسين."],
    [4,2,"across","بغداد","عاصمة العراق، وتضم منطقة الكاظمية."],
    [6,1,"across","سامراء","مدينة عراقية فيها مرقد الإمامين الهادي والعسكري."],
    [6,5,"down","النجف","المدينة العراقية التي يقع فيها مرقد الإمام علي."],
    [10,1,"across","الكوفة","ضُرب الإمام علي في المسجد الكبير في هذه المدينة."]
  ]},
  {"language":"ar","title":"ذكرى عاشوراء","difficulty":1,"entries":[
    [1,1,"down","عاشوراء","اسم اليوم العاشر من شهر محرّم."],
    [1,3,"down","صفر","الشهر الهجري الذي يلي محرّم."],
    [2,1,"across","الفرات","نهر يمر بالقرب من كربلاء."],
    [2,5,"down","الأربعين","ذكرى تُحيى في العشرين من شهر صفر بعد أربعين يوماً على استشهاد الإمام الحسين."],
    [4,8,"down","الحسين","الإمام الثالث عند الشيعة الاثني عشرية."],
    [5,3,"across","محرم","أول شهر في التقويم الهجري."],
    [7,3,"across","العباس","أخو الإمام الحسين لأبيه وحامل لوائه."],
    [9,3,"across","زينب","أخت الإمام الحسين التي بقيت على قيد الحياة بعد واقعة كربلاء."]
  ]},
  {"language":"ar","title":"الصلاة والمسجد","difficulty":0,"entries":[
    [1,1,"across","قرآن","اسم كتاب الإسلام المقدس، من دون أداة التعريف."],
    [1,1,"down","قبلة","الجهة التي يتوجّه إليها المسلمون في الصلاة."],
    [1,3,"down","أذان","النداء الذي يُعلَن به دخول وقت الصلاة."],
    [2,6,"down","سجادة","بساط صغير قد يفرشه المصلّي ليصلّي عليه."],
    [3,3,"across","الفجر","اسم أول صلاة مفروضة في اليوم، وتؤدّى قبل شروق الشمس."],
    [6,2,"across","مئذنة","برج ملحق بالمسجد يُرفع منه النداء للصلاة."],
    [6,2,"down","مسجد","مكان يجتمع فيه المسلمون لأداء الصلاة."],
    [9,2,"across","دعاء","توجّه إلى الله بالطلب والرجاء."]
  ]},
  {"language":"ar","title":"في شهر رمضان","difficulty":0,"entries":[
    [1,2,"down","سحور","وجبة يتناولها الصائم قبل الفجر."],
    [2,4,"down","هلال","شكل القمر الذي يُرى بعد المحاق في بداية الشهر القمري."],
    [3,1,"across","شوال","الشهر الهجري الذي يلي رمضان."],
    [5,3,"across","الفطر","أكمل اسم العيد الذي يأتي بعد رمضان: عيد …"],
    [5,3,"down","إفطار","تناول الطعام أو الشراب عند انتهاء وقت الصوم."],
    [5,7,"down","رمضان","الشهر التاسع من التقويم الهجري."],
    [8,5,"across","صيام","الامتناع عن الأكل والشرب من الفجر إلى وقت الإفطار."],
    [9,1,"across","تمر","ثمر النخيل الذي يشيع تناوله عند الإفطار."]
  ]},
  {"language":"ar","title":"محطات الحج","difficulty":1,"entries":[
    [1,6,"across","منى","وادٍ قريب من مكة يشتهر بخيام الحجاج."],
    [1,6,"down","مكة","المدينة التي تقع فيها الكعبة."],
    [2,1,"down","زمزم","اسم بئر الماء في المسجد الحرام."],
    [2,4,"down","الصفا","التل الذي يبدأ منه السعي إلى المروة."],
    [3,1,"across","مزدلفة","محطة من محطات الحج تقع بين عرفات ومنى."],
    [5,6,"down","عرفات","المكان الذي يقف فيه الحجاج في اليوم التاسع من ذي الحجة."],
    [6,4,"across","إحرام","حالة يدخل فيها الحاج أو المعتمر وفيها التزامات خاصة."],
    [8,4,"across","طواف","الدوران حول الكعبة سبعة أشواط."]
  ]},
  {"language":"ar","title":"ألقاب الأئمة","difficulty":2,"entries":[
    [1,1,"across","الجواد","لقب الإمام التاسع محمد بن علي الذي يدل على الكرم."],
    [1,1,"down","الصادق","لقب الإمام السادس جعفر بن محمد."],
    [1,5,"down","الكاظم","لقب الإمام السابع موسى بن جعفر."],
    [1,8,"down","الهادي","لقب الإمام العاشر علي بن محمد، المدفون في سامراء."],
    [4,1,"across","السجاد","لقب الإمام الرابع الذي يدل على كثرة السجود."],
    [6,3,"across","المهدي","لقب الإمام الثاني عشر عند الشيعة الاثني عشرية."],
    [6,3,"down","الرضا","لقب الإمام الثامن علي بن موسى، المدفون في مشهد."],
    [10,3,"across","الباقر","لقب الإمام الخامس محمد بن علي."]
  ]},
  {"language":"fa","title":"شهرهای زیارتی","difficulty":0,"entries":[
    [1,6,"down","کاظمین","منطقه‌ای در بغداد که حرم امام موسی کاظم و امام جواد در آن است."],
    [2,2,"across","کربلا","شهری در عراق که حرم امام حسین در آن قرار دارد."],
    [2,4,"down","بغداد","پایتخت عراق که منطقهٔ کاظمین در آن قرار دارد."],
    [4,1,"down","سامرا","شهری در عراق که حرم امام هادی و امام حسن عسکری در آن است."],
    [4,8,"down","کوفه","امام علی در مسجد بزرگ این شهر ضربت خورد."],
    [6,1,"across","مشهد","شهری در ایران که حرم امام رضا در آن قرار دارد."],
    [6,6,"across","نجف","شهر زیارتی عراق که آرامگاه امام علی در آن است."]
  ]},
  {"language":"fa","title":"یاد عاشورا","difficulty":1,"entries":[
    [1,1,"down","عاشورا","نام دهمین روز ماه محرم."],
    [1,7,"down","صفر","ماه قمری پس از محرم."],
    [3,3,"down","زینب","خواهر امام حسین که پس از واقعهٔ کربلا زنده ماند."],
    [3,5,"across","محرم","نخستین ماه تقویم هجری قمری."],
    [3,6,"down","حسین","نام امام سوم شیعیان دوازده‌امامی."],
    [6,1,"across","اربعین","مراسم چهلم شهادت امام حسین در بیستم ماه صفر."],
    [6,4,"down","عباس","برادر ناتنی و پرچم‌دار امام حسین."],
    [8,2,"across","فرات","رودی که از نزدیکی کربلا می‌گذرد."]
  ]},
  {"language":"fa","title":"نماز و مسجد","difficulty":0,"entries":[
    [1,3,"down","قرآن","کتاب مقدس مسلمانان."],
    [1,6,"down","قبله","سمتی که مسلمانان هنگام نماز رو به آن می‌ایستند."],
    [2,5,"across","صبح","نماز واجبی که پیش از طلوع خورشید خوانده می‌شود، نماز چه زمانی است؟"],
    [4,2,"across","مناره","برج بلندی که در کنار برخی مسجدها دیده می‌شود."],
    [4,2,"down","مسجد","جایی که مسلمانان برای عبادت و نماز جماعت گرد هم می‌آیند."],
    [6,1,"across","سجاده","زیرانداز کوچکی که بر روی آن نماز می‌خوانند."],
    [6,4,"down","دعا","راز و نیاز با خدا یا درخواست چیزی از او."],
    [8,4,"across","اذان","ندایی که زمان نماز را اعلام می‌کند."]
  ]},
  {"language":"fa","title":"آیین‌های ماه رمضان","difficulty":0,"entries":[
    [1,6,"down","سحری","وعدهٔ غذایی پیش از اذان صبح برای کسی که روزه می‌گیرد."],
    [2,4,"down","افطار","باز کردن روزه در پایان روز."],
    [3,4,"across","فطر","جای خالی را پر کن: عید … در پایان ماه رمضان است."],
    [5,1,"across","خرما","میوهٔ شیرین نخل که بسیاری با آن روزهٔ خود را باز می‌کنند."],
    [5,2,"down","رمضان","نهمین ماه تقویم هجری قمری."],
    [6,4,"across","روزه","عمل عبادی که در آن از سپیده‌دم تا وقت افطار از خوردن و آشامیدن پرهیز می‌شود."],
    [6,7,"down","هلال","شکل باریک و کمانی ماه در آغاز ماه قمری."],
    [9,4,"across","شوال","ماه قمری بعد از رمضان."]
  ]},
  {"language":"fa","title":"ایستگاه‌های حج","difficulty":1,"entries":[
    [1,5,"down","طواف","هفت بار گرد کعبه چرخیدن."],
    [3,1,"down","زمزم","نام چاه آب در مسجدالحرام."],
    [4,1,"across","مزدلفه","نام دیگر مشعرالحرام، میان عرفات و منا."],
    [6,1,"across","منا","دره‌ای نزدیک مکه که در ایام حج چادرهای بسیاری در آن برپا می‌شود."],
    [6,3,"down","احرام","حالتی آیینی که زائر برای آغاز اعمال حج یا عمره وارد آن می‌شود."],
    [6,5,"down","صفا","تپه‌ای که سعی به سوی مروه از آن آغاز می‌شود."],
    [8,2,"across","عرفات","دشتی که حاجیان در روز نهم ذی‌الحجه در آن وقوف می‌کنند."],
    [10,3,"across","مکه","شهری که کعبه در آن قرار دارد."]
  ]},
  {"language":"fa","title":"لقب‌های امامان","difficulty":2,"entries":[
    [1,4,"across","باقر","لقب امام پنجم، محمد بن علی."],
    [1,7,"down","رضا","لقب امام هشتم که آرامگاهش در مشهد است."],
    [3,5,"across","سجاد","لقب امام چهارم که به سجدهٔ بسیار اشاره دارد."],
    [3,6,"down","جواد","لقب امام نهم که به معنی بخشنده است."],
    [4,2,"down","صادق","لقب امام ششم، جعفر بن محمد."],
    [5,1,"across","کاظم","لقب امام هفتم، موسی بن جعفر."],
    [5,4,"down","مهدی","لقب امام دوازدهم شیعیان دوازده‌امامی."],
    [6,4,"across","هادی","لقب امام دهم، علی بن محمد، به معنی هدایت‌کننده."]
  ]}
]
$puzzles$::jsonb)
  loop
    if exists (
      select 1 from public.crossword_puzzles
      where language_code = puzzle->>'language' and title = puzzle->>'title'
    ) then
      continue;
    end if;

    insert into public.crossword_puzzles (language_code, title, difficulty, active)
    values (puzzle->>'language', puzzle->>'title', (puzzle->>'difficulty')::smallint, true)
    returning id into new_puzzle_id;

    insert into public.crossword_entries (puzzle_id, row_number, column_number, direction, solution, clue)
    select new_puzzle_id, (entry->>0)::smallint, (entry->>1)::smallint, entry->>2, entry->>3, entry->>4
    from jsonb_array_elements(puzzle->'entries') as source(entry);
  end loop;
end
$seed$;

commit;
