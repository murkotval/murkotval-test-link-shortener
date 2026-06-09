# LinkShort — URL Shortener & Link Management Platform

**MVP** сервиса сокращения ссылок с архитектурой, заточенной на масштабирование, монетизацию и модульное расширение.

---

## Tech Stack

| Компонент | Технология | Зачем |
|-----------|-----------|-------|
| **Runtime** | Node.js 20+ | Event-loop для I/O-bound редиректов, единый язык с фронтом |
| **Framework** | Express 4 | Минимальный оверхед, зрелая экосистема |
| **Database** | PostgreSQL 16 | Реляционная целостность, JSONB для гибких схем, индексы |
| **Query Builder** | Knex 3 | Миграции, пул соединений, безопасный query building |
| **Templating** | EJS | Zero build step, сервер-сайд рендеринг |
| **Validation** | Joi | Декларативная валидация входных данных |
| **Security** | Helmet, express-rate-limit | HTTP-заголовки, rate limiting |
| **Logging** | Winston | Структурированные логи в JSON |
| **Telegram** | Telegraf 4 | Лёгкая библиотека с middleware и inline-клавиатурами |
| **Testing** | Jest + Supertest | Unit + интеграционные тесты |

---

## Архитектура

### Modular Monolith

```
┌──────────────────────────────────────────────────┐
│                   HTTP Layer                       │
│  Router → Middleware → Controllers                 │
├──────────────────────────────────────────────────┤
│               Application Layer                     │
│  ┌────────┐ ┌─────────┐ ┌──────────┐ ┌─────────┐ │
│  │ Links  │ │Redirect │ │Analytics │ │  Auth   │ │
│  │ Service│ │Pipeline │ │ Service  │ │ Service │ │
│  └───┬────┘ └────┬────┘ └────┬─────┘ └────┬────┘ │
│  ┌───┴────┐ ┌────┴────┐ ┌───┴─────┐ ┌─────┴────┐ │
│  │Billing │ │   Ad    │ │  Slug   │ │ Telegram │ │
│  │Service │ │Decision │ │Generator│ │   Bot    │ │
│  └────────┘ └─────────┘ └─────────┘ └──────────┘ │
├──────────────────────────────────────────────────┤
│               Data Access Layer                    │
│         Repositories (Knex query builder)          │
├──────────────────────────────────────────────────┤
│                    PostgreSQL                       │
│  links │ click_events │ plans │ users │ billing   │
└──────────────────────────────────────────────────┘
```

### Структура папок

```
src/
├── index.js                     # Точка входа (HTTP + Bot)
├── app.js                       # Express app setup
├── config/
│   ├── index.js                 # Env-конфигурация
│   └── database.js              # Knex instance
├── modules/
│   ├── links/                   # CRUD ссылок
│   │   ├── link.controller.js   # HTTP handlers
│   │   ├── link.service.js      # Бизнес-логика
│   │   ├── link.repository.js   # Доступ к БД
│   │   ├── link.routes.js       # Express роуты
│   │   ├── link.validator.js    # Валидация
│   │   └── link.entity.js       # Доменная модель
│   ├── redirect/                # Редирект pipeline
│   │   ├── redirect.controller.js
│   │   ├── redirect.service.js
│   │   ├── redirect.routes.js
│   │   └── redirect.pipeline.js  # Chain of responsibility
│   ├── analytics/               # Клики и статистика
│   ├── billing/                 # Pricing rules engine
│   │   ├── pricing.service.js   # Engine
│   │   └── pricing.rules.js     # Набор правил
│   ├── ad/                      # Ad decision logic
│   ├── slug/                    # Генерация и валидация short code
│   ├── auth/                    # Аутентификация (каркас)
│   └── telegram/                # Telegram bot
│       ├── telegram.bot.js      # Telegraf init, launch, stop
│       ├── telegram.handlers.js # Команды и callback-сценарии
│       ├── telegram.keyboards.js # Inline-клавиатуры
│       └── telegram.service.js  # Обёртка над linkService
├── shared/
│   ├── middleware/              # errorHandler, rateLimiter, requestLogger
│   ├── errors/                  # AppError классы
│   └── utils/                   # urlValidator, pagination, logger
└── views/                       # EJS шаблоны
migrations/                      # Knex миграции (5 файлов, 10 таблиц)
seeds/                           # Тарифы и ad policy
tests/
├── unit/                        # 4 файла, 37 тестов
└── integration/                 # 3 файла
```

---

## База данных

10 таблиц, 5 миграций:

| Таблица | Назначение | Статус |
|---------|-----------|--------|
| `users` | Пользователи, роли | MVP (каркас) |
| `plans` | Тарифы Free/Pro/Business | MVP |
| `subscriptions` | Подписки пользователей | MVP (каркас) |
| `links` | **Основная таблица** — ссылки, short_code, статус | MVP |
| `link_settings` | UTM, теги, ad_bypass_price | MVP (каркас) |
| `click_events` | **События кликов** — ip, ua, referer, device, country | MVP |
| `custom_slugs` | Платные кастомные slug | MVP (каркас) |
| `ad_policies` | Правила показа рекламы | MVP (каркас) |
| `billing_events` | Аудит финансовых операций | MVP (каркас) |
| `audit_logs` | Логи действий пользователей | MVP (каркас) |

---

## API Endpoints

```
POST   /api/links             Создать короткую ссылку
GET    /api/links             Список ссылок (пагинация: ?page=1&limit=20)
GET    /api/links/:id         Детали ссылки
PATCH  /api/links/:id         Обновить (status, title)
DELETE /api/links/:id         Удалить ссылку

GET    /api/analytics/:id/stats     Статистика по ссылке
GET    /api/analytics/:id/clicks    История кликов

POST   /api/auth/register    Регистрация
POST   /api/auth/login       Логин
GET    /api/auth/:id         Профиль

GET    /:shortCode           Редирект на оригинальный URL (публичный)
```

### UI страницы

```
GET  /                    Форма создания ссылки
POST /shorten            Создать (form fallback)
GET  /dashboard          Список ссылок
GET  /dashboard/links/:id  Детали + статистика
GET  /redirect/:shortCode  Interstitial (реклама, если включена)
```

---

## Redirect Pipeline

Chain of Responsibility. Каждый шаг — отдельный класс в `redirect.pipeline.js`.

```
GET /:shortCode
    │
    ▼
[1] ResolveLinkStep      найти ссылку по short_code
    │
    ▼
[2] CheckStatusStep      проверить status === 'active', не expired
    │
    ▼
[3] MonetizationStep     решить: показывать рекламу или нет
    │
    ▼
[4] AdInterstitialStep   если ad — показать interstitial страницу
    │
    ▼
[5] RecordClickStep      асинхронно записать click_event
    │
    ▼
[6] RedirectStep         302 → original_url
```

Добавление нового шага (A/B тест, GeoRedirect):
```js
pipeline.addStep(new MyCustomStep());
```

---

## Monetization / Pricing Rule Engine

Правила в `pricing.rules.js`. Каждое правило — отдельный класс, все правила прогоняются последовательно, цена суммируется.

```js
this.rules = [
  new NoAdLinkRule(),         // ad-free → price = 0
  new BaseAdRemovalRule(),    // + $5 base
  new TrafficBasedPricingRule(), // + $0.50 per 1k monthly clicks
  new PlanDiscountRule(),     // Pro → -20%, Business → -50%
];
```

Новое правило = новый файл + `pricingService.addRule(new MyRule())`.

---

## Telegram Bot

Опциональный модуль. Запускается только если `BOT_TOKEN` указан в `.env`.

### Навигация

```
Main Menu
├── 🔗 New Link       → ввод URL → короткая ссылка
├── 📋 My Links       → список (пагинация 5/стр)
│     └── [link]      → детали: статус, клики, дата
│           ├── 🔴 Deactivate / 🟢 Activate
│           ├── 📊 Stats (клики, страна, устройство)
│           ├── ❌ Delete (с подтверждением)
│           └── ⬅️ Back
├── 📊 Overview       → всего ссылок, активных, кликов
└── ❓ Help
```

### Сценарии

- `/start` — главное меню
- Отправить URL — бот создаёт ссылку и присылает короткую
- `/stats <code>` — статистика по коду
- Inline-кнопки — вся навигация через них

---

## Быстрый старт

### Локально (без Docker)

```bash
# Требования: Node.js 20+, PostgreSQL 16+, npm

# 1. Клонировать и установить
make setup-local

# Альтернатива руками:
# npm install
# createdb link_shortener
# npm run migrate
# npm run seed

# 2. Настроить .env
cp .env.example .env
# (опционально) указать BOT_TOKEN=...

# 3. Запустить
make dev
# → http://localhost:3000
# → Telegram bot (если BOT_TOKEN указан)
```

### Через Docker

```bash
make setup-docker
# или одной командой:
docker compose up --build
```

### Тесты

```bash
make test           # все тесты
make test-unit      # unit (37 тестов, без БД)
make test-integration # интеграционные (нужна БД)
```

---

## Переменные окружения (`.env`)

| Переменная | По умолчанию | Описание |
|-----------|-------------|----------|
| `NODE_ENV` | `development` | Режим работы |
| `PORT` | `3000` | HTTP порт |
| `DB_HOST` | `localhost` | Хост PostgreSQL |
| `DB_PORT` | `5432` | Порт PostgreSQL |
| `DB_NAME` | `link_shortener` | Имя БД |
| `DB_USER` | `postgres` | Пользователь БД |
| `DB_PASSWORD` | `postgres` | Пароль БД |
| `BASE_URL` | `http://localhost:3000` | Базовый URL для коротких ссылок |
| `BOT_TOKEN` | (пусто) | Токен Telegram бота (бот выключен, если пусто) |
| `LOG_LEVEL` | `info` | Уровень логирования |

---

## Что входит в MVP

- [x] Создание короткой ссылки из длинного URL
- [x] Генерация случайного short code (crypto.randomBytes, 7 символов)
- [x] Защита от коллизий (до 10 попыток с проверкой UNIQUE)
- [x] Редирект 302 на оригинальный URL
- [x] Базовая статистика (click_count, last_clicked_at, status)
- [x] События кликов (ip, user_agent, referer, device_type, country)
- [x] Валидация URL (только http/https, max 2048 символов)
- [x] Rate limiting (50 созданий/час, 100 API запросов/15мин)
- [x] UI: форма создания, список ссылок, детали
- [x] Telegram bot с панелью управления
- [x] Модульная архитектура (8 доменов)
- [x] Pricing rule engine (4 правила)
- [x] Redirect pipeline (6 шагов)
- [x] Миграции на все будущие таблицы
- [x] 37 unit-тестов, 3 integration-теста

---

## Что НЕ входит в MVP (заложено архитектурно)

- [ ] Авторизация — таблица `users` + auth сервис готовы, нет JWT/сессий
- [ ] Custom slug — таблица `custom_slugs` + валидатор готовы, нет paywall
- [ ] Ad interstitial — шаблон + pipeline готовы, нет ad network
- [ ] Платежи — `billing_events` + pricing rules готовы, нет Stripe
- [ ] Расширенная аналитика — `click_events` готов собирать country/device/ua
- [ ] API ключи — `plans.api_access` готов, нет генерации ключей
- [ ] Команды и роли — `users.role` готов, нет логики

---

## Roadmap: дальнейшее развитие

### Phase 1 — Core Polish (следующие 1-2 недели)

- [ ] **JWT-авторизация**: логин/регистрация, protected routes, привязка ссылок к пользователю
- [ ] **Dashboard для пользователя**: фильтры, поиск, сортировка, пагинация на UI
- [ ] **Telegram: привязка telegram_id к user**: `/login` через одноразовый код, персональные ссылки
- [ ] **Custom slug**: paywall через pricing rules, покупка через бот

### Phase 2 — Monetization (v1)

- [ ] **Stripe integration**: подписки, одноразовые платежи
- [ ] **Ad interstitial**: реальная реклама (Google AdSense или своя сетка)
- [ ] **Ad removal**: покупка отключения рекламы через billing service
- [ ] **Traffic-based pricing**: автоматический расчёт цены отключения по фактическому трафику
- [ ] **Тарифы**: планы Pro/Business с разными лимитами и возможностями

### Phase 3 — Advanced Analytics (v2)

- [ ] **Unique visits** (по ip + user_agent fingerprint)
- [ ] **Country/city геолокация** (MaxMind GeoIP)
- [ ] **Device/browser/OS** (user-agent parse)
- [ ] **Referrer tracking**
- [ ] **Временные графики** (часы/дни/недели)
- [ ] **UTM-аналитика**
- [ ] **Экспорт в CSV**

### Phase 4 — Platform (v3)

- [ ] **API для внешних интеграций** (API keys, rate limits)
- [ ] **Webhooks** (link_created, link_clicked, subscription_event)
- [ ] **Командный доступ** (роли, team management)
- [ ] **A/B тесты редиректа** (разные URL для разных сегментов)
- [ ] **Geo-редирект** (показывать разный URL в зависимости от страны)
- [ ] **Password-protected links**
- [ ] **Expiring links** (TTL)

### Phase 5 — Scale (архитектурная эволюция)

- [ ] **Message broker** (RabbitMQ/Redis) — вынести click_events из HTTP потока
- [ ] **Отдельный analytics worker** — асинхронная обработка кликов
- [ ] **Отдельный billing service** — выделенный сервис для платежей
- [ ] **Отдельный ad service** — для рекламных решений
- [ ] **Кэширование редиректов** (Redis) — горячие ссылки в памяти
- [ ] **Read replicas** — аналитика на реплике, редиректы на primary

---

## Архитектурные решения, предотвращающие переписывание

| Решение | Проблема | Как решает |
|---------|---------|-----------|
| Modular Monolith | Хаотичный монолит | Каждый домен изолирован, готов к выделению |
| Redirect Pipeline | Логика редиректа жёстко зашита | Шаги добавляются/удаляются конфигурацией |
| Pricing Rule Engine | Цены в коде | Правила — отдельные классы, собираются в массив |
| Событийная модель аналитики | Невозможно расширить поля | click_events.metadata JSONB |
| Разделение short_code / custom_slug | Custom slug нельзя монетизировать | Разные таблицы, разный режим генерации |
| Click count денормализован | COUNT(*) на каждый редирект | Больше не нужно |
| Миграции на будущие таблицы | Дополнительные миграции при старте | Структура готова с первого дня |

---

## Docker (для будущего деплоя)

```bash
docker compose up --build
```

Поднимает:
- `db` — PostgreSQL 16 на порту 5432
- `app` — сервис на порту 3000 (с автозапуском миграций и сидов)

Для изменения переменных — отредактировать `docker-compose.yml` или создать `.env`.

---

## Как другая LLM может продолжить проект

1. **Прочитать этот README** — понять архитектуру и философию
2. **Изучить структуру любого модуля** — все модули повторяют паттерн `controller → service → repository`
3. **Добавить новую фичу** = создать новый модуль в `src/modules/` по тому же шаблону, подключить роуты в `app.js`
4. **Добавить шаг в pipeline** = extends `PipelineStep`, импортнуть в `redirect.pipeline.js`, добавить в массив `this.steps`
5. **Добавить pricing rule** = extends `PricingRule`, импортнуть в `pricing.service.js`, добавить в `this.rules`
6. **Добавить Telegram команду** = новый listener в `telegram.handlers.js`, новая клавиатура в `telegram.keyboards.js`

### Ключевые точки расширения

| Что расширить | Где |
|--------------|-----|
| Новый API endpoint | `src/modules/<name>/` + роут в `app.js` |
| Новый шаг редиректа | `src/modules/redirect/redirect.pipeline.js` |
| Новое pricing правило | `src/modules/billing/pricing.rules.js` |
| Новая Telegram команда | `src/modules/telegram/telegram.handlers.js` |
| Новая таблица | `migrations/` + knex migrate |
| Новая аналитика | `click_events.metadata` (JSONB) — без миграции |
