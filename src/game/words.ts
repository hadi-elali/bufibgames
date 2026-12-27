export const customCategory = 'Eigene Begriffe';

export const sets = [
  {
    id: 'ahlulbayt',
    label: "Ahlulbayt", labelKey: 'themeAhlulbayt', shortKey: 'themeAhlulbayt', icon: "heart",
    rows: [
      ["Prophet Muhammad (s.)", "Imam Ali (a.)", "Sayyida Fatima (a.)", "Imam Hasan (a.)", "Imam Hussain (a.)", "Sayyida Zainab (a.)", "Imam Mahdi (a.)", "Die zwölf Imame"],
      ["Imam Zain al-Abidin (a.)", "Imam Muhammad al-Baqir (a.)", "Imam Jaʿfar as-Sadiq (a.)", "Imam Musa al-Kazim (a.)", "Imam Ali ar-Rida (a.)", "Imam Muhammad al-Jawad (a.)", "Imam Ali al-Hadi (a.)", "Imam Hasan al-Askari (a.)"],
      ["Ahl al-Kisa", "Hadith al-Kisa", "Nahj al-Balagha", "As-Sahifa as-Sajjadiyya", "Hadith ath-Thaqalain", "Zulfiqar", "Amir al-Muʾminin", "Tasbih von Fatima (a.)"]
    ]
  },
  {
    id: 'orte-schreine',
    label: "Orte & Schreine", labelKey: 'themePlaces', shortKey: 'themePlacesShort', icon: "place",
    rows: [
      ["Mekka", "Medina", "Kaaba", "Karbala", "Nadschaf", "Moschee", "Minarett", "Goldene Kuppel"],
      ["Kufa", "Maschhad", "Samarra", "Qom", "Prophetenmoschee", "Berg Arafat", "Zamzam-Brunnen", "Friedhof al-Baqiʿ"],
      ["Wadi as-Salam", "Moschee von Kufa", "Masjid as-Sahla", "Kadhimiyya", "Schrein von Sayyida Masuma (a.)", "Höhle Hira", "Ghadir Khumm", "Höhle Thaur"]
    ]
  },
  {
    id: 'karbala-arbain',
    label: "Karbala & Arbaʿin", labelKey: 'themeKarbala', shortKey: 'themeKarbalaShort', icon: "flag",
    rows: [
      ["Rote Fahne", "Wasser", "Zelt", "Pilgerweg", "Schrein", "Wüste", "Schwarze Kleidung", "Pferd"],
      ["Ashura", "Arbaʿin", "Muharram", "Euphrat", "Abu Fadl al-Abbas (a.)", "Wasserschlauch", "Trauerversammlung", "Standarte"],
      ["Ziyarat Ashura", "Ziyarat Arbaʿin", "Bain al-Haramain", "Maukib", "Hurr ibn Yazid", "Habib ibn Mazahir", "Ali al-Akbar (a.)", "Qasim ibn Hasan (a.)"]
    ]
  },
  {
    id: 'gebet-dua',
    label: "Gebet & Duʿa", labelKey: 'themePrayer', shortKey: 'themePrayerShort', icon: "hands",
    rows: [
      ["Gebetsteppich", "Gebetsstein (Turba)", "Gebetskette", "Morgengebet", "Gebetswaschung", "Bittgebet", "Gebetsruf", "Freitagsgebet"],
      ["Qibla", "Sujud", "Rukuʿ", "Qunut", "Salawat", "Tayammum", "Duʿa Kumail", "Nachtgebet"],
      ["Duʿa al-Iftitah", "Duʿa an-Nudba", "Duʿa al-Ahd", "Duʿa Abu Hamza ath-Thumali", "Duʿa al-Jawshan al-Kabir", "Taschahhud", "Iqama", "Salat al-Ayat"]
    ]
  },
  {
    id: 'koran-propheten',
    label: "Koran & Propheten", labelKey: 'themeQuran', shortKey: 'themeQuranShort', icon: "book",
    rows: [
      ["Koran", "Sure", "Vers", "Prophet Nuh (a.)", "Prophet Musa (a.)", "Prophet Ibrahim (a.)", "Prophet Isa (a.)", "Arche"],
      ["Sure al-Fatiha", "Sure al-Ikhlas", "Engel Dschibril", "Prophet Yusuf (a.)", "Prophet Yunus (a.)", "Sayyida Maryam (a.)", "Sure al-Baqara", "Offenbarung"],
      ["Ayat al-Kursi", "Sure al-Insan", "Sure al-Kauthar", "Ayat at-Tathir", "Sure al-Qadr", "Die Gefährten der Höhle", "Luqman", "Dhul-Qarnain"]
    ]
  },
  {
    id: 'feste-alltag',
    label: "Feste & Alltag", labelKey: 'themeFestivals', shortKey: 'themeFestivalsShort', icon: "moon",
    rows: [
      ["Ramadan", "Fasten", "Datteln", "Halbmond", "Fest des Fastenbrechens", "Opferfest", "Spende", "Pilgerreise"],
      ["Iftar", "Suhur", "Eid al-Ghadir", "Laylat al-Qadr", "Hadsch", "Umra", "Radschab", "Schaʿban"],
      ["Mubahala", "Mabʿath", "Zakat al-Fitra", "Chums", "Iʿtikaf", "Tag von Arafat", "Dhul-Hidscha", "Mitte des Schaʿban"]
    ]
  }
] as const;

export const bundledWordLists = sets.map(({ rows }) => rows);
export type WordLists = readonly (readonly (readonly string[])[])[];
