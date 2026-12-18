import { arabic } from './ar';

export const languages = ['id', 'en', 'ar'] as const;
export type Language = (typeof languages)[number];
export const isLanguage = (value: unknown): value is Language =>
  languages.includes(value as Language);

export const hasArabicTranslation = (english: string, override?: string) =>
  Boolean(override || arabic[english]);

export function translate(indonesian: string, english: string, language: Language, arabicOverride?: string) {
  if (language === 'ar') return arabicOverride || arabic[english] || indonesian;
  return language === 'en' ? english : indonesian;
}

export const metadata: Record<Language, { title: string; description: string }> = {
  id: {
    title: 'Yahya Nursidik | Akar & Nalar',
    description: 'Yahya Nursidik adalah praktisi dan konsultan pendidikan dengan pengalaman lebih dari 14 tahun di bidang pendidikan dan teknologi.',
  },
  en: {
    title: 'Yahya Nursidik | Akar & Nalar',
    description: 'Yahya Nursidik is an educator and consultant with more than 14 years of experience in education and technology.',
  },
  ar: {
    title: 'يحيى نورصديق | Akar & Nalar',
    description: 'يحيى نورصديق تربوي ومستشار في التعليم يتمتع بخبرة تزيد على ١٤ عامًا في مجالي التعليم والتقنية.',
  },
};

export function portfolioCount(count: number, total: number, language: Language) {
  const format = new Intl.NumberFormat(language, language === 'ar' ? { numberingSystem: 'arab' } : undefined);
  const shown = format.format(count);
  const all = format.format(total);
  if (language === 'ar') return `عرض ${shown} من أصل ${all} من الأعمال`;
  if (language === 'en') return `${shown} of ${all} works shown`;
  return `${shown} dari ${all} karya ditampilkan`;
}
