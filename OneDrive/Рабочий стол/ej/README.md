# Электронный журнал (ej)

Web-based Gradebook — Лабораторная работа

Стек: Next.js 14 / React / TypeScript / Tailwind — NestJS / Prisma / PostgreSQL — JWT

### Роли
- **Студент**: расписание, журнал, предмет, лабораторная с загрузкой решения
- **Преподаватель**: расписание, журнал с Excel-like гридом, программа предмета, проверка сдач

### Быстрый старт

1. Поднимите БД:
```bash
docker-compose up -d
```
Postgres: `postgres://ej:ej@localhost:5432/ej`

2. Backend
```bash
cd ej/backend
cp .env.example .env
npm install
npx prisma migrate dev --name init
npm run seed
npm run start:dev
```
API: http://localhost:4000

3. Frontend
```bash
cd ../frontend
npm install
cp .env.local.example .env.local
npm run dev
```
App: http://localhost:3000

Тестовые аккаунты:
- Преподаватель: `teacher@ej.local` / `teacher123`
- Студент: `student@ej.local` / `student123`
- Студент 2: `ivanov@ej.local` / `student123`

### Структура для команды из 4 человек

**Человек 1 — Backend Core / Auth — Тимлид**
`backend/prisma/schema.prisma`, `backend/src/auth/`, `backend/src/users/`, `backend/src/main.ts`, `docker-compose.yml`

**Человек 2 — Backend Journal / Labs API**
`backend/src/journal/`, `backend/src/subjects/`, `backend/src/labs/`, `backend/src/schedule/`, `backend/uploads/`

**Человек 3 — Frontend Student**
`frontend/app/login/`, `frontend/app/(student)/`, `frontend/components/student/`, `frontend/lib/`

**Человек 4 — Frontend Teacher**
`frontend/app/(teacher)/`, `frontend/components/journal-grid/`

Каждый делает PR в main из своей ветки: `feat/auth-core`, `feat/journal-api`, `feat/student-ui`, `feat/teacher-ui`

API контракт см. в `backend/src/` — все REST, JWT Bearer.

### Фишки журнала преподавателя
- ЛКМ по клетке — ввод оценки с клавиатуры / попап
- СКМ (средняя кнопка) — опоздание
- ПКМ — отсутствие
- Подсветка строки/колонки при ховере
- Отчисленные — серые, новые — зеленая рамка
- Авто-определение опозданий по времени урока (в БД)

