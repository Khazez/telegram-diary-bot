import type { BotContext } from '../middleware/user.js';
import { mainKeyboard } from '../keyboards.js';
import { insertEntry } from '../../db/supabase.js';
import { t } from '../../i18n/index.js';
import {
  currentDateInTz,
  formatDisplayDate,
  parseDateRange,
  todayRange,
  weekRange,
} from '../../parsers/date-parser.js';
import { formatWorkoutLabel } from '../../parsers/format.js';
import { formatMoney, parseEntries, parseQuery } from '../../parsers/message-parser.js';
import {
  buildDayReport,
  buildExpenseReport,
  buildPeriodSummary,
  buildWorkoutReport,
} from '../../services/reports.js';

export async function handleToday(ctx: BotContext) {
  const range = todayRange(ctx.user.timezone);
  const body = await buildPeriodSummary(ctx.user.id, range, ctx.user.language);
  await ctx.reply(t(ctx.user.language, 'todaySummary', range.label, body));
}

export async function handleWeek(ctx: BotContext) {
  const range = weekRange(ctx.user.timezone);
  const body = await buildPeriodSummary(ctx.user.id, range, ctx.user.language);
  await ctx.reply(t(ctx.user.language, 'weekSummary', range.label, body));
}

async function saveEntries(ctx: BotContext, entries: NonNullable<ReturnType<typeof parseEntries>>) {
  if (entries.length === 0) return false;

  const date = currentDateInTz(ctx.user.timezone);
  const displayDate = formatDisplayDate(date);
  const replies: string[] = [];

  for (const parsed of entries) {
    await insertEntry(ctx.user.id, date, parsed.type, parsed.content, parsed.metadata);

    switch (parsed.type) {
      case 'expense': {
        const amount = formatMoney(Number(parsed.metadata.amount ?? 0));
        const category = String(parsed.metadata.category ?? 'прочее');
        replies.push(t(ctx.user.language, 'entryExpense', amount, category, displayDate));
        break;
      }
      case 'workout':
        replies.push(
          t(
            ctx.user.language,
            'entryWorkout',
            formatWorkoutLabel(parsed.content),
            displayDate,
          ),
        );
        break;
      case 'activity':
        replies.push(t(ctx.user.language, 'entryActivity', parsed.content, displayDate));
        break;
      case 'note':
        replies.push(t(ctx.user.language, 'entryNote', parsed.content, displayDate));
        break;
    }
  }

  await ctx.reply(replies.join('\n\n'));
  return true;
}

async function handleQuery(ctx: BotContext, text: string): Promise<boolean> {
  const query = parseQuery(text, ctx.user.language);
  if (!query) return false;

  const range = parseDateRange(query.dateText, ctx.user.language, ctx.user.timezone);
  if (!range) {
    await ctx.reply(t(ctx.user.language, 'notUnderstood'));
    return true;
  }

  let response: string;
  switch (query.kind) {
    case 'expense':
      response = await buildExpenseReport(ctx.user.id, range, ctx.user.language);
      break;
    case 'workout':
      response = await buildWorkoutReport(ctx.user.id, range, ctx.user.language);
      break;
    case 'activity':
      response = await buildDayReport(ctx.user.id, range, ctx.user.language);
      break;
    default:
      response = await buildPeriodSummary(ctx.user.id, range, ctx.user.language);
  }

  await ctx.reply(response);
  return true;
}

export async function handleText(ctx: BotContext) {
  const text = ctx.message?.text?.trim();
  if (!text) return;

  const lang = ctx.user.language;

  if (text === t(lang, 'btnToday')) {
    await handleToday(ctx);
    return;
  }
  if (text === t(lang, 'btnWeek')) {
    await handleWeek(ctx);
    return;
  }
  if (text === t(lang, 'btnHelp')) {
    await ctx.reply(t(lang, 'help'), { reply_markup: mainKeyboard(lang) });
    return;
  }

  if (await handleQuery(ctx, text)) return;

  const entries = parseEntries(text);
  if (await saveEntries(ctx, entries)) return;

  await ctx.reply(t(ctx.user.language, 'notUnderstood'));
}
