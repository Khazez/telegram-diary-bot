import { langKeyboard, mainKeyboard } from '../keyboards.js';
import type { BotContext } from '../middleware/user.js';
import { updateUserLanguage } from '../../db/supabase.js';
import { t } from '../../i18n/index.js';
import type { Language } from '../../types/index.js';

export { langKeyboard };

export async function handleStart(ctx: BotContext) {
  const name = ctx.from?.first_name ?? 'друг';

  await ctx.reply(t(ctx.user.language, 'welcome', name), {
    reply_markup: langKeyboard(),
  });
  await ctx.reply(t(ctx.user.language, 'help'), {
    reply_markup: mainKeyboard(ctx.user.language),
  });
}

export async function handleHelp(ctx: BotContext) {
  await ctx.reply(t(ctx.user.language, 'help'), {
    reply_markup: mainKeyboard(ctx.user.language),
  });
}

export async function handleLang(ctx: BotContext) {
  await ctx.reply(t(ctx.user.language, 'chooseLang'), {
    reply_markup: langKeyboard(),
  });
}

export async function handleLangCallback(ctx: BotContext, lang: Language) {
  await updateUserLanguage(ctx.user.id, lang);
  ctx.user.language = lang;
  await ctx.answerCallbackQuery();
  await ctx.editMessageText(t(lang, 'langSet'));
  await ctx.reply(t(lang, 'help'), { reply_markup: mainKeyboard(lang) });
}

export async function handleLangCommand(ctx: BotContext) {
  await handleLang(ctx);
}
