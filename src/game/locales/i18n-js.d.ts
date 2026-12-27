declare module 'i18n-js' {
  const i18n: {
    translations: Record<string, Record<string, string | Partial<Record<string, string>>>>;
    defaultLocale: string;
    fallbacks: boolean;
    pluralization: Record<string, (count: number) => string[]>;
    t(key: string, options: Record<string, string | number>): string;
  };

  export default i18n;
}
