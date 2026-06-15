import type { EntryType, Language, ParsedEntry } from '../types/index.js';
import { normalizeActivityContent } from './format.js';

type QueryKind = 'expense' | 'activity' | 'workout' | 'all';

export interface ParsedQuery {
  kind: QueryKind;
  dateText: string;
}

const CURRENCY = /(?:₸|тг\.?|тенге|tg|kzt)/gi;

function normalizeAmount(raw: string): number {
  const cleaned = raw.replace(/\s/g, '').replace(',', '.');
  const lower = cleaned.toLowerCase();
  if (lower.endsWith('k') || lower.endsWith('к')) {
    return parseFloat(lower.slice(0, -1)) * 1000;
  }
  return parseFloat(cleaned);
}

function cleanCategory(raw: string): string {
  return raw
    .replace(CURRENCY, '')
    .replace(/^(?:на|за|для)\s+/i, '')
    .trim()
    .toLowerCase() || 'прочее';
}

function parseExpense(text: string): ParsedEntry | null {
  // расход 500 тг обед / расход 500 на обед
  let match = text.match(
    /(?:расход|расходы|шығын|шығындар)\s+([\d\s.,]+(?:k|к)?)\s*(.*)?/i,
  );
  if (match) {
    const amount = normalizeAmount(match[1]);
    if (!Number.isNaN(amount) && amount > 0) {
      const category = cleanCategory(match[2]?.trim() || 'прочее');
      return { type: 'expense', content: category, metadata: { amount, category } };
    }
  }

  // 500 тг обед / 500 тенге обед
  match = text.match(/^(\d[\d\s.,]*)\s*(?:₸|тг\.?|тенге|tg|kzt)\s+(.+)$/i);
  if (match) {
    const amount = normalizeAmount(match[1]);
    const category = cleanCategory(match[2]);
    if (!Number.isNaN(amount) && amount > 0) {
      return { type: 'expense', content: category, metadata: { amount, category } };
    }
  }

  // 500 тенге на обед / потратил 500 на такси
  match = text.match(
    /(?:(?:потратил|потратила|жұмсадым|жұмсады)\s+)?([\d\s.,]+(?:k|к)?)\s*(?:₸|тг\.?|тенге|tg|kzt)?\s*(?:на|за|для)?\s*(.+)?/i,
  );
  if (match && !/^(трениров|жаттығ|делал|занимал|істед)/i.test(text)) {
    const amount = normalizeAmount(match[1]);
    const rest = match[2]?.trim();
    if (!Number.isNaN(amount) && amount > 0 && rest && !/^\d/.test(rest)) {
      const category = cleanCategory(rest);
      return { type: 'expense', content: category, metadata: { amount, category } };
    }
  }

  return null;
}

function parseWorkout(text: string): ParsedEntry | null {
  const lower = text.toLowerCase().trim();

  // сделал (одну) тренировку — без описания
  if (/^(?:сделал|сделала|был|была)\s+(?:одну\s+)?тренировку?\.?$/i.test(lower)) {
    return { type: 'workout', content: 'тренировка', metadata: {} };
  }
  if (/^(?:одна|одну)\s+тренировку?\.?$/i.test(lower)) {
    return { type: 'workout', content: 'тренировка', metadata: {} };
  }

  const match = text.match(/(?:тренировка|тренировку|жаттығу)\s*[:\s]?\s*(.+)/i);
  if (match) {
    const body = match[1].trim();
    return buildWorkout(body || 'тренировка');
  }

  return null;
}

function buildWorkout(body: string): ParsedEntry {
  const metadata: Record<string, unknown> = {};
  const kmMatch = body.match(/(\d+(?:[.,]\d+)?)\s*км/i);
  if (kmMatch) metadata.distance_km = parseFloat(kmMatch[1].replace(',', '.'));
  const minMatch = body.match(/(\d+)\s*(?:мин|минут|минуты|мин)/i);
  if (minMatch) metadata.duration_min = parseInt(minMatch[1], 10);
  return { type: 'workout', content: body || 'тренировка', metadata };
}

function parseActivity(text: string): ParsedEntry | null {
  let match = text.match(
    /(?:делал|делала|істедім|істед|активность|активност)\s*[:\s]?\s*(.+)/i,
  );
  if (match) {
    return { type: 'activity', content: match[1].trim(), metadata: {} };
  }

  // занимался вайбкодингом / занимался спортом (не тренировка)
  match = text.match(/(?:занимался|занималась|айналыстым|айналысты)\s+(.+)/i);
  if (match && !/^(?:спорт|спортом|трениров)/i.test(match[1])) {
    return { type: 'activity', content: normalizeActivityContent(match[1].trim()), metadata: {} };
  }

  return null;
}

function parseNote(text: string): ParsedEntry | null {
  const match = text.match(/(?:заметка|заметку|ескертпе|жазба)\s*[:\s]?\s*(.+)/i);
  if (!match) return null;
  return { type: 'note', content: match[1].trim(), metadata: {} };
}

/** Запись — не вопрос */
function isEntry(text: string): boolean {
  const lower = text.toLowerCase().trim();
  if (/^(расход|расходы|шығын|тренировка|жаттығу|делал|делала|заметка|істедім)\b/i.test(lower))
    return true;
  if (/^\d+\s*(?:₸|тг|тенге)/i.test(lower)) return true;
  if (/^\d+\s+\S/.test(lower) && /(?:тг|тенге|₸)/i.test(lower)) return true;
  if (/^(?:потратил|потратила|занимался|занималась|сделал.*трениров)/i.test(lower)) return true;
  return false;
}

function isQuestion(text: string): boolean {
  if (isEntry(text)) return false;

  const lower = text.toLowerCase().trim();
  if (lower.includes('?')) return true;
  if (/^(сколько|қанша)\b/.test(lower)) return true;
  if (/^(?:что|не)\s+(?:я\s+)?(?:делал|делала|істед)/i.test(lower)) return true;
  if (/^(?:что делал|что делала|не істед|не істеген)/i.test(lower)) return true;
  if (/(?:расходы|шығындар)\s+(?:за|бойы|апта)/i.test(lower)) return true;
  if (/(?:потратил|потратила|жұмсадым)\s+(?:за|с|от|бойы)/i.test(lower)) return true;
  if (/(?:сколько|қанша)\s+(?:потратил|потратила|трениров|жаттығ|жұмса)/i.test(lower)) return true;
  if (/(?:что|не)\s+(?:я\s+)?(?:делал|делала|істед)/i.test(lower)) return true;
  if (/(?:чем занимался|чем занималась)/i.test(lower)) return true;
  return false;
}

function detectQueryKind(text: string): QueryKind {
  const lower = text.toLowerCase();
  if (/(?:потратил|потратила|расход|шығын|жұмса)/i.test(lower)) return 'expense';
  if (/(?:трениров|жаттығ|спорт)/i.test(lower)) return 'workout';
  if (/(?:делал|делала|занимался|істед|не істед)/i.test(lower)) return 'activity';
  return 'all';
}

export function parseEntry(text: string): ParsedEntry | null {
  const trimmed = text.trim();
  return (
    parseExpense(trimmed) ??
    parseWorkout(trimmed) ??
    parseActivity(trimmed) ??
    parseNote(trimmed)
  );
}

/** Несколько записей через запятую */
export function parseEntries(text: string): ParsedEntry[] {
  const parts = text
    .split(/[,;]|\n/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (parts.length <= 1) {
    const one = parseEntry(text.trim());
    return one ? [one] : [];
  }

  const results: ParsedEntry[] = [];
  for (const part of parts) {
    const entry = parseEntry(part);
    if (entry) results.push(entry);
  }
  return results;
}

export function parseQuery(text: string, _lang: Language): ParsedQuery | null {
  if (!isQuestion(text)) return null;
  return { kind: detectQueryKind(text), dateText: text };
}

export function formatMoney(amount: number): string {
  return `${amount.toLocaleString('ru-RU')} ₸`;
}

export function entryTypeLabel(type: EntryType, lang: Language): string {
  const ru: Record<EntryType, string> = {
    expense: 'расход',
    workout: 'тренировка',
    activity: 'дело',
    note: 'заметка',
  };
  const kk: Record<EntryType, string> = {
    expense: 'шығын',
    workout: 'жаттығу',
    activity: 'істе',
    note: 'жазба',
  };
  return (lang === 'kk' ? kk : ru)[type];
}
