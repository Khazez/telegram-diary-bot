import { getEntriesInRange } from '../db/supabase.js';
import { t } from '../i18n/index.js';
import { formatDisplayDate, toDateString } from '../parsers/date-parser.js';
import {
  formatActivityLabel,
  formatExpenseCategory,
  formatWorkoutLabel,
} from '../parsers/format.js';
import { formatMoney } from '../parsers/message-parser.js';
import type {
  DateRange,
  Entry,
  ExpenseSummary,
  Language,
  WorkoutSummary,
} from '../types/index.js';

function summarizeExpenses(entries: Entry[]): ExpenseSummary {
  const byCategory: Record<string, number> = {};
  let total = 0;

  for (const e of entries) {
    const amount = Number(e.metadata?.amount ?? 0);
    const category = String(e.metadata?.category ?? e.content ?? 'прочее');
    total += amount;
    byCategory[category] = (byCategory[category] ?? 0) + amount;
  }

  return { total, byCategory };
}

function summarizeWorkouts(entries: Entry[]): WorkoutSummary {
  let totalDurationMin = 0;
  let totalDistanceKm = 0;

  for (const e of entries) {
    totalDurationMin += Number(e.metadata?.duration_min ?? 0);
    totalDistanceKm += Number(e.metadata?.distance_km ?? 0);
  }

  return {
    count: entries.length,
    totalDurationMin,
    totalDistanceKm,
    items: entries,
  };
}

export async function buildExpenseReport(
  userId: string,
  range: DateRange,
  lang: Language,
): Promise<string> {
  const entries = await getEntriesInRange(
    userId,
    toDateString(range.start),
    toDateString(range.end),
    'expense',
  );

  if (entries.length === 0) return t(lang, 'noData');

  const { total, byCategory } = summarizeExpenses(entries);
  const breakdown = Object.entries(byCategory)
    .sort((a, b) => b[1] - a[1])
    .map(([cat, sum]) => `• ${cat}: ${formatMoney(sum)}`)
    .join('\n');

  return t(lang, 'expenseReport', range.label, formatMoney(total), breakdown);
}

export async function buildActivityReport(
  userId: string,
  range: DateRange,
  lang: Language,
): Promise<string> {
  const entries = await getEntriesInRange(
    userId,
    toDateString(range.start),
    toDateString(range.end),
    'activity',
  );

  if (entries.length === 0) return t(lang, 'noData');

  const items = entries
    .map((e) => `• ${formatDisplayDate(e.entry_date)}: ${e.content}`)
    .join('\n');

  return t(lang, 'activityReport', range.label, items);
}

export async function buildWorkoutReport(
  userId: string,
  range: DateRange,
  lang: Language,
): Promise<string> {
  const entries = await getEntriesInRange(
    userId,
    toDateString(range.start),
    toDateString(range.end),
    'workout',
  );

  if (entries.length === 0) return t(lang, 'noData');

  const summary = summarizeWorkouts(entries);
  const count = t(lang, 'workoutCount', String(summary.count));

  const details = summary.items
    .map((e) => {
      const parts = [formatWorkoutLabel(e.content)];
      const dur = e.metadata?.duration_min;
      const dist = e.metadata?.distance_km;
      if (dur) parts.push(`${dur} мин`);
      if (dist) parts.push(`${dist} км`);
      return `• ${formatDisplayDate(e.entry_date)}: ${parts.join(' · ')}`;
    })
    .join('\n');

  return t(lang, 'workoutReport', range.label, count, details);
}

export async function buildDayReport(
  userId: string,
  range: DateRange,
  lang: Language,
): Promise<string> {
  const entries = await getEntriesInRange(
    userId,
    toDateString(range.start),
    toDateString(range.end),
  );

  if (entries.length === 0) return t(lang, 'noData');

  const order = { expense: 0, workout: 1, activity: 2, note: 3 };
  const sorted = [...entries].sort(
    (a, b) => (order[a.type] ?? 9) - (order[b.type] ?? 9),
  );

  const lines: string[] = [];

  for (const e of sorted) {
    switch (e.type) {
      case 'expense': {
        const amount = formatMoney(Number(e.metadata?.amount ?? 0));
        const cat = formatExpenseCategory(String(e.metadata?.category ?? e.content));
        lines.push(`💰 ${cat}: ${amount}`);
        break;
      }
      case 'workout':
        lines.push(`🏃 ${formatWorkoutLabel(e.content)}`);
        break;
      case 'activity':
        lines.push(`📝 ${formatActivityLabel(e.content)}`);
        break;
      case 'note':
        lines.push(`📌 ${formatActivityLabel(e.content)}`);
        break;
    }
  }

  return t(lang, 'dayReport', range.label, lines.join('\n'));
}

export async function buildPeriodSummary(
  userId: string,
  range: DateRange,
  lang: Language,
): Promise<string> {
  const entries = await getEntriesInRange(
    userId,
    toDateString(range.start),
    toDateString(range.end),
  );

  if (entries.length === 0) return t(lang, 'summaryEmpty');

  const expenses = entries.filter((e) => e.type === 'expense');
  const workouts = entries.filter((e) => e.type === 'workout');
  const activities = entries.filter((e) => e.type === 'activity' || e.type === 'note');

  const lines: string[] = [];

  if (expenses.length > 0) {
    const { total } = summarizeExpenses(expenses);
    lines.push(t(lang, 'summaryExpenses', formatMoney(total)));
  }
  if (workouts.length > 0) {
    lines.push(t(lang, 'summaryWorkouts', t(lang, 'workoutCount', String(workouts.length))));
  }
  if (activities.length > 0) {
    lines.push(t(lang, 'summaryActivities', t(lang, 'recordsCount', String(activities.length))));
  }

  return lines.join('\n');
}
