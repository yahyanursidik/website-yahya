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
    description: 'Yahya Nursidik, praktisi dan konsultan pendidikan, berbagi catatan dan karya untuk guru dan orang tua yang mendampingi anak tumbuh di sekolah dan di rumah.',
  },
  en: {
    title: 'Yahya Nursidik | Akar & Nalar',
    description: 'Educator and consultant Yahya Nursidik shares reflections and projects for teachers and parents helping children grow at school and at home.',
  },
  ar: {
    title: 'يحيى نورصديق | Akar & Nalar',
    description: 'يشارك التربوي والمستشار التعليمي يحيى نورصديق تأملاته وأعماله مع المعلّمين والأهل الذين يرافقون الأطفال في نموّهم في المدرسة والبيت.',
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
