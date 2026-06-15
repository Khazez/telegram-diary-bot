import type { Language } from '../types/index.js';

type Messages = Record<string, string | ((...args: string[]) => string)>;

const ru: Messages = {
  welcome: (name: string) =>
    `Привет, ${name}! 👋\n\nЯ твой ежедневник в Telegram.\n\nЗаписывай расходы, дела и тренировки — потом спрашивай за любой период.\n\nПримеры:\n• расход 3500 еда\n• тренировка бег 5 км 30 мин\n• делал: работал над проектом\n\nВопросы:\n• сколько потратил с пн по ср?\n• что делал на прошлой неделе?\n• сколько тренировался в марте?`,
  chooseLang: 'Выбери язык / Тілді таңда:',
  langSet: 'Язык: Русский 🇷🇺',
  help: `📖 Команды:

/start — начать
/help — справка
/today — сводка за сегодня
/week — сводка за неделю
/lang — сменить язык

✏️ Запись:
расход 1200 еда
тренировка зал 60 мин
делал: встреча с клиентом
заметка: идея для проекта

❓ Запросы:
сколько потратил с 10 по 13 июня?
расходы за неделю
что делал вчера?
сколько тренировался с пн по пт?`,
  entryExpense: (amount: string, category: string, date: string) =>
    `✅ Расход ${amount} · ${category} · ${date}`,
  entryWorkout: (desc: string, date: string) => `✅ Тренировка: ${desc} · ${date}`,
  entryActivity: (desc: string, date: string) => `✅ Запись: ${desc} · ${date}`,
  entryNote: (desc: string, date: string) => `✅ Заметка: ${desc} · ${date}`,
  notUnderstood:
    'Не понял 🤔\n\nПопробуй (можно несколько через запятую):\n• расход 500 тг обед\n• 500 тенге на такси\n• тренировка зал 40 мин\n• занимался вайбкодингом\n• сколько потратил за неделю?\n\n/help — все команды',
  noData: 'За этот период записей нет.',
  expenseReport: (period: string, total: string, breakdown: string) =>
    `📊 Расходы ${period}:\n${breakdown}\n\n💰 Итого: ${total}`,
  activityReport: (period: string, items: string) => `📝 ${period}:\n${items}`,
  workoutReport: (period: string, count: string, details: string) =>
    `🏃 Тренировки ${period}:\n${count}\n${details}`,
  todaySummary: (date: string, body: string) => `📅 Сегодня (${date}):\n${body}`,
  weekSummary: (period: string, body: string) => `📅 Неделя (${period}):\n${body}`,
  dayReport: (period: string, items: string) => `📅 ${period}:\n${items}`,
  summaryEmpty: 'Пока пусто — добавь первую запись!',
  summaryExpenses: (total: string) => `💰 Расходы: ${total}`,
  summaryWorkouts: (count: string) => `🏃 Тренировки: ${count}`,
  summaryActivities: (count: string) => `📝 Записи: ${count}`,
  workoutCount: (n: string) => {
    const num = parseInt(n, 10);
    const mod = num % 10;
    const mod100 = num % 100;
    if (mod100 >= 11 && mod100 <= 19) return `${num} тренировок`;
    if (mod === 1) return `${num} тренировка`;
    if (mod >= 2 && mod <= 4) return `${num} тренировки`;
    return `${num} тренировок`;
  },
  recordsCount: (n: string) => `${n} записей`,
  total: 'Итого',
  categoryOther: 'прочее',
  btnToday: '📅 Сегодня',
  btnWeek: '📆 Неделя',
  btnHelp: '❓ Справка',
};

const kk: Messages = {
  welcome: (name: string) =>
    `Сәлем, ${name}! 👋\n\nМен — Telegram күндік дневнигің.\n\nШығындар, істер мен жаттығуларды жаз — кейін кез келген кезең бойынша сұра.\n\nМысалдар:\n• шығын 3500 тамақ\n• жаттығу жүгіру 5 км 30 мин\n• істедім: жоба бойынша жұмыс\n\nСұрақтар:\n• дс-ден ср дейін қанша жұмсадым?\n• өткен апта не істедім?\n• наурызда қанша жаттықтым?`,
  chooseLang: 'Тілді таңда / Выбери язык:',
  langSet: 'Тіл: Қазақша 🇰🇿',
  help: `📖 Командалар:

/start — бастау
/help — анықтама
/today — бүгінгі қорытынды
/week — апталық қорытынды
/lang — тілді ауыстыру

✏️ Жазба:
шығын 1200 тамақ
жаттығу зал 60 мин
істедім: клиентпен кездесу
жазба: жоба идеясы

❓ Сұрақтар:
10-13 маусым аралығында қанша жұмсадым?
апта бойы шығындар
кеше не істедім?
дс-жм жаттығулар?`,
  entryExpense: (amount: string, category: string, date: string) =>
    `✅ Шығын ${amount} · ${category} · ${date}`,
  entryWorkout: (desc: string, date: string) => `✅ Жаттығу: ${desc} · ${date}`,
  entryActivity: (desc: string, date: string) => `✅ Жазба: ${desc} · ${date}`,
  entryNote: (desc: string, date: string) => `✅ Ескертпе: ${desc} · ${date}`,
  notUnderstood:
    'Түсінбедім 🤔\n\nКөріңіз:\n• шығын 1500 көлік\n• жаттығу жүгіру 3 км\n• апта бойы қанша жұмсадым?\n\n/help — барлық командалар',
  noData: 'Бұл кезеңде жазбалар жоқ.',
  expenseReport: (period: string, total: string, breakdown: string) =>
    `📊 Шығындар ${period}:\n${breakdown}\n\n💰 Барлығы: ${total}`,
  activityReport: (period: string, items: string) => `📝 ${period}:\n${items}`,
  workoutReport: (period: string, count: string, details: string) =>
    `🏃 Жаттығулар ${period}:\n${count}\n${details}`,
  todaySummary: (date: string, body: string) => `📅 Бүгін (${date}):\n${body}`,
  weekSummary: (period: string, body: string) => `📅 Апта (${period}):\n${body}`,
  dayReport: (period: string, items: string) => `📅 ${period}:\n${items}`,
  summaryEmpty: 'Әзірге бос — алғашқы жазбаны қос!',
  summaryExpenses: (total: string) => `💰 Шығындар: ${total}`,
  summaryWorkouts: (count: string) => `🏃 Жаттығулар: ${count}`,
  summaryActivities: (count: string) => `📝 Жазбалар: ${count}`,
  workoutCount: (n: string) => `${n} жаттығу`,
  recordsCount: (n: string) => `${n} жазба`,
  total: 'Барлығы',
  categoryOther: 'basqa',
  btnToday: '📅 Бүгін',
  btnWeek: '📆 Апта',
  btnHelp: '❓ Анықтама',
};

const catalogs: Record<Language, Messages> = { ru, kk };

export function t(lang: Language, key: string, ...args: string[]): string {
  const msg = catalogs[lang][key];
  if (!msg) return key;
  if (typeof msg === 'function') return msg(...args);
  return msg;
}

export function langLabel(lang: Language): string {
  return lang === 'ru' ? '🇷🇺 Русский' : '🇰🇿 Қазақша';
}
