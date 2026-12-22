# Чеки витрат

Full-stack застосунок для обліку витрат: користувач додає чек із назвою, сумою та фото, переглядає список і видаляє зайве. Розгорнутий в Azure, деплой виконує GitHub Actions.

> Навчальний проєкт. Входу немає: API доступний усім, хто знає адресу, тому не завантажуйте справжні чеки.

## Технології

| Частина | Технологія | Сервіс Azure |
|---|---|---|
| `frontend/` | React, TypeScript, Vite, MUI | Static Web Apps |
| `backend/` | NestJS, TypeScript, TypeORM | App Service |
| База даних | PostgreSQL | Azure Database for PostgreSQL |
| Фото | `@azure/storage-blob` | Blob Storage |

## Архітектура

```mermaid
flowchart LR
  Browser["Браузер (React)"] -->|REST| API["API (NestJS)"]
  API -->|"назва, сума, ім'я фото"| DB[("PostgreSQL")]
  API -->|файли фото| Blob[("Blob Storage")]
```

- Контейнер із фото закритий: браузер отримує їх лише через API.
- Тип фото визначається за вмістом файлу, а не за тим, що заявив клієнт.
- Якщо запис у базу не вдався, завантажене фото видаляється.
- Схема бази змінюється лише через міграції, вони запускаються під час старту API.

## Локальний запуск

Потрібні Node.js 24 і PostgreSQL. Акаунт Azure не потрібен: Blob Storage імітує Azurite.

```bash
createdb receipts
cd backend && cp .env.example .env && npm install
cd ../frontend && cp .env.example .env && npm install
```

Далі три термінали:

```bash
cd backend && npm run storage
```

```bash
cd backend && npm run start:dev
```

```bash
cd frontend && npm run dev
```

Відкрийте http://localhost:5173. Таблиця і контейнер для фото створюються під час запуску API.

## API

| Метод | Шлях | Що робить |
|---|---|---|
| GET | `/api/receipts` | Список чеків |
| POST | `/api/receipts` | Створити: `title`, `amountInCents`, `photo` (multipart) |
| GET | `/api/receipts/:id/photo` | Фото чека |
| DELETE | `/api/receipts/:id` | Видалити чек і фото |

Сума зберігається в копійках. Фото: JPG, PNG або WebP до 5 МБ.

## Перевірки

```bash
cd backend && npm run lint && npm test && npm run build
```

```bash
cd frontend && npm run lint && npm run build
```

## Деплой

Після push у `main` запускається workflow для тієї частини, яка змінилася. Його також можна запустити вручну на вкладці **Actions**.

| Workflow | Кроки |
|---|---|
| `deploy-backend.yml` | lint → тести → build → App Service |
| `deploy-frontend.yml` | lint → build → Static Web Apps |

**GitHub → Settings → Secrets and variables → Actions:**

| Тип | Name | Значення |
|---|---|---|
| Variable | `AZURE_WEBAPP_NAME` | Назва Web App |
| Variable | `VITE_API_URL` | Адреса API без `/` в кінці |
| Secret | `AZURE_WEBAPP_PUBLISH_PROFILE` | Publish profile Web App |
| Secret | `AZURE_STATIC_WEB_APPS_API_TOKEN` | Deployment token Static Web App |

**Azure → Web App → Environment variables:**

| Name | Значення |
|---|---|
| `DATABASE_URL` | Рядок підключення до PostgreSQL |
| `AZURE_STORAGE_CONNECTION_STRING` | Рядок підключення до сховища |
| `AZURE_STORAGE_CONTAINER` | Назва контейнера для фото |
| `FRONTEND_URL` | Адреса фронтенду без `/` в кінці, для CORS |

Startup Command: `node dist/main.js`.
