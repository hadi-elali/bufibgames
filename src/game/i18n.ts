import i18n from 'i18n-js';
import { createContext, useContext } from 'react';
import { Platform } from 'react-native';

import ar from './locales/ar';
import de from './locales/de';
import en from './locales/en';
import fa from './locales/fa';
import { customCategory, sets } from './words';

export const languages = {
  de: 'Deutsch',
  en: 'English',
  ar: 'العربية',
  fa: 'فارسی',
} as const;

export type Language = keyof typeof languages;
export type TranslationKey = keyof typeof de;
type Plurals = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };
type Translations = { [K in TranslationKey]: (typeof de)[K] extends string ? string : Plurals };
type Values = Record<string, string | number>;

export const defaultLanguage: Language = 'de';

export function isLanguage(value: unknown): value is Language {
  return typeof value === 'string' && Object.hasOwn(languages, value);
}

i18n.translations = { de, en, ar, fa } satisfies Record<Language, Translations>;
i18n.defaultLocale = defaultLanguage;
i18n.fallbacks = true;

const arabic = new Intl.PluralRules('ar');
i18n.pluralization.ar = count => [arabic.select(count), 'other'];

export function translationFor(language: Language) {
  const rtl = language === 'ar' || language === 'fa';
  const direction = rtl ? 'rtl' : 'ltr';
  return {
    language,
    rtl,
    direction,
    webLocale: Platform.OS === 'web' ? { dir: direction, lang: language } : {},
    t: (key: TranslationKey, values?: Values) => i18n.t(key, { ...values, locale: language }),
  } as const;
}

export const GameTranslation = createContext(translationFor(defaultLanguage));
export const useGameTranslation = () => useContext(GameTranslation);

export const levelLabels = ['levelEasy', 'levelMedium', 'levelHard', 'levelMixed'] as const;

export function categoryLabel(category: string, t: ReturnType<typeof translationFor>['t']) {
  const theme = sets.find(({ label }) => label === category);
  if (theme) return t(theme.labelKey);
  return category === customCategory ? t('themeCustom') : category;
}
