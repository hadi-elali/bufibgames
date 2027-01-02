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

const arabicPluralRules = typeof Intl !== 'undefined' && typeof Intl.PluralRules === 'function'
  ? new Intl.PluralRules('ar')
  : undefined;

function arabicPluralCategory(count: number): Intl.LDMLPluralRule {
  if (arabicPluralRules) return arabicPluralRules.select(count);

  // Arabic cardinal rules for runtimes without Intl.PluralRules.
  const value = Math.abs(count);
  if (value === 0) return 'zero';
  if (value === 1) return 'one';
  if (value === 2) return 'two';

  const remainder = value % 100;
  if (!Number.isInteger(remainder)) return 'other';
  if (remainder >= 3 && remainder <= 10) return 'few';
  if (remainder >= 11) return 'many';
  return 'other';
}

i18n.pluralization.ar = count => [arabicPluralCategory(count), 'other'];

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
