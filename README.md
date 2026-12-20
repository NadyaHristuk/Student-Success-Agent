# Student Success Agent

[English](#english) · [Українська](#українська)

## English

Student Success Agent is a team hackathon prototype for mentors and course managers at online schools. It explores how signals such as late assignments and gaps in learning activity can help mentors decide which students to check in with and why.

The repository contains a React dashboard and student profiles, a TypeScript/Express API backed by PostgreSQL, and exported n8n workflows for optional AI analysis. Those workflows can generate an outreach draft for a mentor to review and copy. The prototype does not send it automatically. The local demo uses sample data, not a live LMS or Slack connection.

### Run the local demo

**Prerequisites:** Git, Node.js and npm, and Docker with the Compose plugin. Use a fresh local database: `npm run seed:run` replaces existing demo table data.

From a terminal:

```bash
git clone https://github.com/NadyaHristuk/Student-Success-Agent.git
cd Student-Success-Agent
cp .env.example .env
BIND_HOST=127.0.0.1 docker compose up -d --wait postgres

cd backend
npm ci
npm run migrate:up
npm run seed:run
npm run dev
```

Keep the API running. In a second terminal, from the repository root:

```bash
cd frontend
npm ci
npm run dev
```

Open [the dashboard](http://localhost:5180/) and [check the API](http://localhost:3000/health). The health check should return `{ "status": "ok", "db": true }`. The PostgreSQL port is `5433` by default.

The checked-in [demo dataset](data/oulad/sample.json) contains 15 students, with activity sampled from [OULAD](https://doi.org/10.6084/m9.figshare.5081998) (CC BY 4.0) and synthetic Slack messages. The starter demo does not download the full dataset and needs no API key. A fresh dashboard can show education activity before any AI analysis has been run; an empty AI results section is expected. For AI scans and draft generation, see the separate [n8n setup guide](infra/n8n/README.md), which requires an Anthropic API key for LLM calls.

## Українська

Student Success Agent — командний хакатонний прототип для менторів і менеджерів курсів онлайн-шкіл. Ідея проєкту: за простроченими завданнями, перервами в навчальній активності та іншими сигналами допомогти ментору зрозуміти, кому зі студентів варто написати і чому.

У репозиторії є дашборд і профілі студентів на React, API на TypeScript/Express із PostgreSQL та експортовані сценарії n8n для окремого AI-аналізу. Сценарії можуть згенерувати чернетку повідомлення, яку ментор може переглянути й скопіювати. Прототип не надсилає її автоматично. Локальне демо працює на тестових даних, без підключення до реальних LMS чи Slack.

### Локальний запуск демо

**Потрібні:** Git, Node.js і npm, а також Docker із Compose. Використовуй нову локальну базу: команда `npm run seed:run` замінює наявні дані в таблицях демо.

Виконай [команди запуску вище](#run-the-local-demo): клонуй цей репозиторій, запусти PostgreSQL, виконай міграції та завантаж демо-дані. Залиш API запущеним і в окремому терміналі запусти фронтенд.

Відкрий [дашборд](http://localhost:5180/) і [перевір API](http://localhost:3000/health): очікувана відповідь `{ "status": "ok", "db": true }`. Типовий порт PostgreSQL: `5433`.

У [демо-вибірці](data/oulad/sample.json) є 15 студентів, навчальні дані з [OULAD](https://doi.org/10.6084/m9.figshare.5081998) (CC BY 4.0) і синтетичні повідомлення Slack. Для базового демо не треба завантажувати повний набір даних або вводити API-ключ. До першого AI-аналізу дашборд показує навчальну активність без результатів AI-оцінювання. Для сканування й генерації чернеток дивись [окрему інструкцію n8n](infra/n8n/README.md): для викликів моделі знадобиться ключ Anthropic.

## Developer notes / Нотатки для розробників

- [Project vision and team roles / Концепція та ролі в команді](docs/PROJECT_VISION.md)
- [Mentor research / Дослідження роботи ментора](docs/research/goit-interview.md)
- [OULAD data mapping / Мапінг даних OULAD](data/oulad/MAPPING.md)
- [n8n workflows / Сценарії n8n](n8n/workflows/)
- [Developer conventions / Правила роботи з кодом](CLAUDE.md)
