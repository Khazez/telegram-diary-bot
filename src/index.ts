import 'dotenv/config';
import { Bot } from 'grammy';
import {
  handleHelp,
  handleLang,
  handleLangCallback,
  handleStart,
} from './bot/handlers/commands.js';
import { handleText, handleToday, handleWeek } from './bot/handlers/messages.js';
import { userMiddleware, type BotContext } from './bot/middleware/user.js';
import type { Language } from './types/index.js';

const token = process.env.BOT_TOKEN?.trim();
if (!token || token === 'your_bot_token_here') {
  console.error('BOT_TOKEN is not set. Copy .env.example to .env and add your token.');
  process.exit(1);
}

const bot = new Bot<BotContext>(token);

bot.use(userMiddleware);

bot.command('start', handleStart);
bot.command('help', handleHelp);
bot.command('lang', handleLang);
bot.command('today', handleToday);
bot.command('week', handleWeek);

bot.callbackQuery(/^lang:(ru|kk)$/, async (ctx) => {
  const lang = ctx.match![1] as Language;
  await handleLangCallback(ctx, lang);
});

bot.on('message:text', handleText);

bot.catch((err) => {
  console.error('Bot error:', err);
});

console.log('🤖 Diary bot starting...');

try {
  const me = await bot.api.getMe();
  console.log(`✅ Bot found: @${me.username}`);
} catch {
  console.error(`
❌ Неверный BOT_TOKEN!

Telegram не узнал бота. Сделай так:
1. Открой @BotFather в Telegram
2. /mybots → выбери бота → API Token
3. Скопируй токен заново (без пробелов)
4. Вставь в .env: BOT_TOKEN=...
5. Сохрани файл и снова: npm run dev
`);
  process.exit(1);
}

bot.start({
  onStart: (info) => console.log(`✅ @${info.username} is running`),
});
