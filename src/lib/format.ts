import type { DatePrecision, Gender, LifeStatus, Person } from './types';

export function formatGender(gender: Gender): string {
  if (gender === 'male') return 'ذكر';
  if (gender === 'female') return 'أنثى';
  return 'غير محدد';
}

export function formatLifeStatus(status: LifeStatus): string {
  if (status === 'alive') return 'حي';
  if (status === 'deceased') return 'متوفى';
  return 'غير معلوم';
}

export function formatDate(value: string | null, precision: DatePrecision): string {
  if (!value) return 'غير معروف';
  if (precision === 'year') return value.slice(0, 4);
  if (precision === 'month') return value.slice(0, 7);
  if (precision === 'approx') return `حوالي ${value.slice(0, 4)}`;
  return value;
}

export function formatLifeYears(person: Person): string {
  const birth = person.birth_date ? formatDate(person.birth_date, person.birth_date_precision) : '';
  const death = person.death_date ? formatDate(person.death_date, person.death_date_precision) : '';
  if (birth && death) return `${birth} — ${death}`;
  if (birth && person.life_status !== 'deceased') return `مواليد ${birth}`;
  if (death) return `توفي ${death}`;
  return 'التواريخ غير موثقة';
}

export function normalizeArabic(input: string): string {
  return input
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/ـ/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .trim();
}

export function slugifyArabicName(input: string): string {
  const normalized = normalizeArabic(input)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90);
  const suffix = Math.random().toString(36).slice(2, 8);
  return `${normalized || 'person'}-${suffix}`;
}
