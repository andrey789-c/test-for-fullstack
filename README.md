# Журнал работ — строительный объект

Веб-приложение для учёта выполненных работ на объекте: список записей, фильтрация по дате, CRUD через API.

## Стек

| Слой | Технологии
|------|------------
| **Backend** | NestJS, Prisma, PostgreSQL 
| **Frontend** | React, TypeScript, Vite 
| **UI** | Tailwind CSS, shadcn/ui 
| **Данные** | TanStack Query 

## API

- `GET /work-types` — справочник видов работ
- `GET /journal-entries?dateFrom=&dateTo=&sort=asc|desc`
- `POST /journal-entries`
- `PATCH /journal-entries/:id`
- `DELETE /journal-entries/:id`

## Запуск

**Требования:** Node.js 20+, Docker.

> PostgreSQL в Docker слушает порт **5433** (чтобы не конфликтовать с локальным Postgres на 5432).

### 1. База данных

```bash
docker compose up -d
```

### 2. Backend

```bash
cd backend
cp .env.example .env
npm install
npx prisma migrate deploy
npx prisma db seed
npm run start:dev
```

API: http://localhost:3000

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

UI: http://localhost:5173 (прокси `/api` → backend)

## Структура

```
backend/     NestJS + Prisma
frontend/    React + Vite
docker-compose.yml   PostgreSQL
```
