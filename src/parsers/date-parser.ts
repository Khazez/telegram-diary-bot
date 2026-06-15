import {
  addDays,
  endOfDay,
  endOfMonth,
  endOfWeek,
  format,
  parse,
  startOfDay,
  startOfWeek,
  subDays,
} from 'date-fns';
import { ru } from 'date-fns/locale';
import { toZonedTime } from 'date-fns-tz';
import type { DateRange, Language } from '../types/index.js';

const WEEKDAY_RU: Record<string, number> = {
  пн: 1,
  понедельник: 1,
  вт: 2,
  вторник: 2,
  ср: 3,
  среда: 3,
  чт: 4,
  четверг: 4,
  пт: 5,
  пятница: 5,
  сб: 6,
  суббота: 6,
  вс: 0,
  воскресенье: 0,
};

const WEEKDAY_KK: Record<string, number> = {
  дс: 1,
  дүйсенбі: 1,
  сс: 2,
  сейсенбі: 2,
  ср: 3,
  сәрсенбі: 3,
  бс: 4,
  бейсенбі: 4,
  жм: 5,
  жұма: 5,
  сн: 6,
  сенбі: 6,
  жс: 0,
  жексенбі: 0,
};

const MONTHS_RU: Record<string, number> = {
  январ: 0,
  января: 0,
  янв: 0,
  феврал: 1,
  февраля: 1,
  фев: 1,
  март: 2,
  марта: 2,
  мар: 2,
  апрел: 3,
  апреля: 3,
  апр: 3,
  май: 4,
  мая: 4,
  июн: 5,
  июня: 5,
  июл: 6,
  июля: 6,
  август: 7,
  августа: 7,
  авг: 7,
  сентябр: 8,
  сентября: 8,
  сен: 8,
  октябр: 9,
  октября: 9,
  окт: 9,
  ноябр: 10,
  ноября: 10,
  ноя: 10,
  декабр: 11,
  декабря: 11,
  дек: 11,
};

const MONTHS_KK: Record<string, number> = {
  қаңтар: 0,
  ақпан: 1,
  наурыз: 2,
  сәуір: 3,
  мамыр: 4,
  маусым: 5,
  шілде: 6,
  тамыз: 7,
  қыркүйек: 8,
  қазан: 9,
  қараша: 10,
  желтоқсан: 11,
};

function nowInTz(timezone: string): Date {
  return toZonedTime(new Date(), timezone);
}

function fmt(d: Date): string {
  return format(d, 'd MMM yyyy', { locale: ru });
}

function fmtShort(d: Date): string {
  return format(d, 'd MMM', { locale: ru });
}

function getWeekdayMap(lang: Language): Record<string, number> {
  return lang === 'kk' ? { ...WEEKDAY_RU, ...WEEKDAY_KK } : WEEKDAY_RU;
}

function getMonthMap(lang: Language): Record<string, number> {
  return lang === 'kk' ? { ...MONTHS_RU, ...MONTHS_KK } : MONTHS_RU;
}

function resolveWeekday(name: string, lang: Language, ref: Date): Date {
  const map = getWeekdayMap(lang);
  const target = map[name.toLowerCase()];
  if (target === undefined) throw new Error('unknown weekday');

  const current = startOfWeek(ref, { weekStartsOn: 1 });
  return addDays(current, target === 0 ? 6 : target - 1);
}

function parseMonthName(text: string, lang: Language): number | undefined {
  const lower = text.toLowerCase();
  const map = getMonthMap(lang);
  for (const [key, idx] of Object.entries(map)) {
    if (lower.includes(key)) return idx;
  }
  return undefined;
}

function range(start: Date, end: Date, label: string): DateRange {
  return { start: startOfDay(start), end: endOfDay(end), label };
}

export function todayRange(timezone: string): DateRange {
  const now = nowInTz(timezone);
  return range(now, now, fmt(now));
}

export function weekRange(timezone: string): DateRange {
  const now = nowInTz(timezone);
  const start = startOfWeek(now, { weekStartsOn: 1 });
  const end = endOfWeek(now, { weekStartsOn: 1 });
  return range(start, end, `${fmtShort(start)} — ${fmtShort(end)}`);
}

export function yesterdayRange(timezone: string): DateRange {
  const now = nowInTz(timezone);
  const y = subDays(now, 1);
  return range(y, y, fmt(y));
}

export function lastWeekRange(timezone: string): DateRange {
  const now = nowInTz(timezone);
  const thisWeekStart = startOfWeek(now, { weekStartsOn: 1 });
  const start = subDays(thisWeekStart, 7);
  const end = subDays(thisWeekStart, 1);
  return range(start, end, `${fmtShort(start)} — ${fmtShort(end)}`);
}

export function parseDateRange(text: string, lang: Language, timezone: string): DateRange | null {
  const lower = text
    .toLowerCase()
    .trim()
    .replace(/\?+$/, '')
    .replace(/[.,!]+$/, '');
  const now = nowInTz(timezone);

  if (/^(сегодня|бүгін)$/.test(lower) || lower.includes('сегодня') || lower.includes('бүгін')) {
    return todayRange(timezone);
  }
  if (/^(вчера|кеше)$/.test(lower) || lower.includes('вчера') || lower.includes('кеше')) {
    return yesterdayRange(timezone);
  }
  if (
    lower.includes('на этой неделе') ||
    lower.includes('этой неделе') ||
    lower.includes('за неделю') ||
    lower.includes('апта бойы') ||
    lower.includes('осы апта')
  ) {
    return weekRange(timezone);
  }
  if (
    lower.includes('на прошлой неделе') ||
    lower.includes('прошлой неделе') ||
    lower.includes('прошлая неделя') ||
    lower.includes('өткен апта')
  ) {
    return lastWeekRange(timezone);
  }

  const monthIdx = parseMonthName(lower, lang);
  if (monthIdx !== undefined && (lower.includes('в ') || lower.includes('за '))) {
    const year = now.getFullYear();
    const start = new Date(year, monthIdx, 1);
    const end = endOfMonth(start);
    return range(start, end, format(start, 'LLLL yyyy', { locale: ru }));
  }

  const dateRangeMatch = lower.match(
    /(?:с\s+)?(\d{1,2})\s*(?:по|-)\s*(\d{1,2})\s*([а-яёқғүұіөңһa-z]+)?/i,
  );
  if (dateRangeMatch) {
    const d1 = parseInt(dateRangeMatch[1], 10);
    const d2 = parseInt(dateRangeMatch[2], 10);
    let month = now.getMonth();
    const monthPart = dateRangeMatch[3];
    if (monthPart) {
      const m = parseMonthName(monthPart, lang);
      if (m !== undefined) month = m;
    }
    const year = now.getFullYear();
    const start = new Date(year, month, d1);
    const end = new Date(year, month, d2);
    return range(start, end, `${fmtShort(start)} — ${fmtShort(end)}`);
  }

  const weekdayRange = lower.match(
    /(?:с|от)\s*([а-яёa-z]{2,12})\s*(?:по|-)\s*([а-яёa-z]{2,12})/i,
  );
  if (weekdayRange) {
    const start = resolveWeekday(weekdayRange[1], lang, now);
    let end = resolveWeekday(weekdayRange[2], lang, now);
    if (end < start) end = addDays(end, 7);
    return range(start, end, `${fmtShort(start)} — ${fmtShort(end)}`);
  }

  // 14 июня / что делал 14 июня
  const singleDayMatch = lower.match(/(\d{1,2})\s+([а-яёқғүұіөңһa-z]+)/i);
  if (singleDayMatch) {
    const day = parseInt(singleDayMatch[1], 10);
    const month = parseMonthName(singleDayMatch[2], lang);
    if (month !== undefined) {
      const d = new Date(now.getFullYear(), month, day);
      return range(d, d, fmt(d));
    }
  }

  const dotMatch = lower.match(/(\d{1,2})\.(\d{1,2})(?:\.(\d{2,4}))?/);
  if (dotMatch) {
    const day = parseInt(dotMatch[1], 10);
    const month = parseInt(dotMatch[2], 10) - 1;
    let year = now.getFullYear();
    if (dotMatch[3]) {
      year = parseInt(dotMatch[3], 10);
      if (year < 100) year += 2000;
    }
    const d = new Date(year, month, day);
    return range(d, d, fmt(d));
  }

  return null;
}

export function toDateString(d: Date): string {
  return format(d, 'yyyy-MM-dd');
}

export function formatDisplayDate(dateStr: string): string {
  const d = parse(dateStr, 'yyyy-MM-dd', new Date());
  return format(d, 'd MMM yyyy', { locale: ru });
}

export function currentDateInTz(timezone: string): string {
  return toDateString(nowInTz(timezone));
}
