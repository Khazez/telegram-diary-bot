/** Нормализация текста для показа и сохранения */

const JUNK_WORKOUT = /^(?:у|ю|а|я|.|..)$/i;

export function formatWorkoutLabel(content: string | null | undefined): string {
  const text = (content ?? '').trim();
  if (!text || JUNK_WORKOUT.test(text) || /^тренировк[ауи]?$/i.test(text)) {
    return 'тренировка';
  }
  return text;
}

export function formatActivityLabel(content: string | null | undefined): string {
  const text = (content ?? '').trim();
  if (!text) return 'запись';
  return text;
}

export function formatExpenseCategory(category: string | null | undefined): string {
  const text = (category ?? 'прочее').trim().toLowerCase();
  if (!text) return 'Прочее';
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function normalizeActivityContent(raw: string): string {
  const text = raw.trim();
  if (/^(?:занимался|занималась|делал|делала)\s/i.test(text)) return text;
  return `занимался ${text}`;
}
