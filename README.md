# Telegram Diary Bot

> **Отдельный проект.** Не связан с барбершопом `3-jyz`.  
> Свой репозиторий, своя база данных, свой деплой.

Telegram-ежедневник: расходы, дела, тренировки. Запросы за любой период.

**Языки:** русский, қазақша · **Валюта:** ₸ (тенге)

---

## Где лежит проект

```
C:\Users\KhazezB\telegram-diary-bot\    ← этот бот
C:\Users\KhazezB\3-jyz\                 ← барбершоп (другой проект)
```

Открывай в Cursor **папку `telegram-diary-bot`**, а не `3-jyz`.

---

## Подробный запуск (Windows)

### Шаг 0. Что нужно заранее

- [Node.js 20+](https://nodejs.org) — проверка: `node -v`
- Аккаунт Telegram
- Аккаунт [Supabase](https://supabase.com) (бесплатный тариф хватит)

---

### Шаг 1. Создай бота в Telegram

1. Открой [@BotFather](https://t.me/BotFather)
2. Отправь `/newbot`
3. **Имя** (как видят пользователи): например `Мой дневник`
4. **Username** (латиница, оканчивается на `bot`): например `my_diary_kz_bot`
5. BotFather пришлёт **токен** — длинная строка вида:
   ```
   7123456789:AAHxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   ```
6. Сохрани токен — он нужен для `.env`

> Токен — как пароль. Не публикуй в GitHub и не отправляй никому.

---

### Шаг 2. Создай базу данных в Supabase

1. Зайди на [supabase.com](https://supabase.com) → **New project**
2. Выбери организацию, имя проекта (например `diary-bot`), пароль БД, регион (ближе к Казахстану — `Frankfurt` или `Singapore`)
3. Дождись создания проекта (~2 мин)

#### 2.1. Создай таблицы

1. В левом меню: **SQL Editor** → **New query**
2. Открой файл `supabase/migrations/001_initial.sql` из этого проекта
3. Скопируй **весь** SQL и нажми **Run**
4. Должно быть `Success` — созданы таблицы `users` и `entries`

#### 2.2. Скопируй ключи API

1. **Settings** (шестерёнка) → **API**
2. Скопируй:
   - **Project URL** → это `SUPABASE_URL`  
     Пример: `https://abcdefgh.supabase.co`
   - **service_role** (secret) → это `SUPABASE_SERVICE_ROLE_KEY`  
     Длинный JWT-токен, начинается с `eyJ...`

> Используй именно **service_role**, не `anon` public key. Бот работает на сервере и пишет в БД от своего имени.

---

### Шаг 3. Настрой `.env`

Открой PowerShell:

```powershell
cd C:\Users\KhazezB\telegram-diary-bot
copy .env.example .env
notepad .env
```

Заполни файл:

```env
BOT_TOKEN=7123456789:AAHxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
SUPABASE_URL=https://abcdefgh.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
DEFAULT_TIMEZONE=Asia/Almaty
```

Сохрани и закрой Notepad.

---

### Шаг 4. Установи зависимости и запусти

```powershell
cd C:\Users\KhazezB\telegram-diary-bot
npm install
npm run dev
```

Если всё ок, в терминале появится:

```
🤖 Diary bot starting...
✅ @my_diary_kz_bot is running
```

**Оставь терминал открытым** — пока он работает, бот онлайн.

---

### Шаг 5. Проверь в Telegram

1. Найди своего бота по username (из шага 1)
2. Нажми **Start** или отправь `/start`
3. Выбери язык: 🇷🇺 или 🇰🇿
4. Попробуй:

```
расход 1500 кофе
тренировка бег 3 км 20 мин
делал: настроил бота
```

5. Спроси:

```
сколько потратил сегодня?
/today
```

---

## Команды бота

| Команда | Что делает |
|---------|------------|
| `/start` | Регистрация, приветствие |
| `/help` | Справка |
| `/today` | Сводка за сегодня |
| `/week` | Сводка за неделю |
| `/lang` | Сменить язык |

Кнопки внизу: **Сегодня**, **Неделя**, **Справка**.

---

## Примеры сообщений

**Запись (RU):**
```
расход 3500 еда
тренировка зал 60 мин
делал: встреча с клиентом
заметка: идея для проекта
```

**Запись (KZ):**
```
шығын 2000 көлік
жаттығу жүгіру 5 км
істедім: жоба бойынша жұмыс
```

**Запросы:**
```
сколько потратил с пн по ср?
расходы за неделю
что делал вчера?
сколько тренировался в марте?
```

---

## Частые проблемы

### `BOT_TOKEN is not set`
Файл `.env` не создан или пустой. Сделай шаг 3.

### `Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY`
Проверь `.env` — ключи без кавычек и пробелов.

### Бот не отвечает
- Терминал с `npm run dev` должен быть запущен
- Проверь токен в BotFather: `/mybots` → твой бот → API Token

### Ошибка Supabase при записи
- SQL-миграция выполнена? (шаг 2.1)
- Используешь **service_role**, не anon key?

### `npm install` падает с сетевой ошибкой
Повтори команду или попробуй:
```powershell
npm install --registry https://registry.npmjs.org
```

---

## Структура проекта

```
telegram-diary-bot/
├── src/
│   ├── index.ts           # точка входа
│   ├── bot/               # handlers, клавиатуры
│   ├── db/                # Supabase
│   ├── i18n/              # RU / KZ
│   ├── parsers/           # даты, сообщения
│   └── services/          # отчёты
├── supabase/migrations/   # SQL для БД
├── .env.example           # шаблон переменных
└── package.json
```

---

## Деплой (когда захочешь 24/7)

Локально бот работает только пока открыт терминал. Для постоянной работы:

- [Railway](https://railway.app) — простой деплой Node.js
- [Fly.io](https://fly.io)
- VPS (любой Linux-сервер)

На сервере те же переменные из `.env`, команда запуска: `npm start`.

---

## Git и GitHub (отдельный репозиторий)

```powershell
cd C:\Users\KhazezB\telegram-diary-bot
git init
git add .
git commit -m "Initial commit: Telegram diary bot MVP"
```

На GitHub создай **новый** репозиторий (не связанный с 3-jyz) и запушь.

---

## Дальше (v2)

- [ ] Свободный текст через AI
- [ ] Подписка / лимиты для других пользователей
- [ ] Экспорт CSV
- [ ] Веб-панель
