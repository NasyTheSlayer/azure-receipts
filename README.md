# Чеки витрат

Навчальний проєкт для практики з Azure: витрата з назвою, сумою та фото чека.

| Частина | Технологія | Сервіс Azure |
|---|---|---|
| `frontend/` | React, TypeScript, MUI | Static Web Apps |
| `backend/` | NestJS, TypeORM | App Service |
| База даних | PostgreSQL | Azure Database for PostgreSQL |
| Фото | `@azure/storage-blob` | Blob Storage |

> У застосунку немає входу: після деплою API доступний усім, хто знає адресу. Не завантажуйте справжні чеки.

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

## Деплой через Azure Portal

Відкрийте https://portal.azure.com. Усі ресурси створюйте в одній Resource Group `receipts-rg` і в одному регіоні. Назви кнопок можуть трохи відрізнятися.

Перед початком створіть сповіщення: **Cost Management → Budgets → Add**. Воно попереджає про витрати, але не зупиняє їх.

### 1. Сховище для фото

1. **Storage accounts → Create**: Resource group `receipts-rg` (Create new), Redundancy **LRS**.
2. Після створення: **Security + networking → Access keys → Connection string → Show**. Він знадобиться на кроці 4.

### 2. База даних

1. **Azure Database for PostgreSQL flexible servers → Create**, Workload type **Development**. Перевірте ціну перед створенням.
2. Authentication: **PostgreSQL authentication**, задайте логін і пароль.
3. Networking: **Public access** і дозвіл на доступ із сервісів Azure. Це спрощення для навчання, у продакшні беруть приватну мережу.
4. Після створення: **Databases → Add** → `receipts`.

Рядок підключення (спецсимволи в паролі треба закодувати, наприклад `@` → `%40`):

```text
postgresql://LOGIN:PASSWORD@SERVER.postgres.database.azure.com:5432/receipts?sslmode=verify-full
```

### 3. API

**App Services → Create → Web App**:

- Publish **Code**, Runtime stack **Node 24 LTS**, Operating System **Linux**
- Pricing plan **Free F1**
- вкладка Deployment: Continuous deployment **Disable** (workflow вже є в репозиторії), Basic authentication **Enable** (потрібна для publish profile)

### 4. Налаштування API

У створеному Web App:

1. **Settings → Environment variables → App settings**:

   | Name | Value |
   |---|---|
   | `DATABASE_URL` | рядок із кроку 2 |
   | `AZURE_STORAGE_CONNECTION_STRING` | рядок із кроку 1 |
   | `AZURE_STORAGE_CONTAINER` | `receipts` |
   | `FRONTEND_URL` | адреса з кроку 5, без `/` в кінці |

   `PORT` додавати не треба, його задає Azure.
2. **Settings → Configuration → Startup Command**: `node dist/main.js`

### 5. Фронтенд

**Static Web Apps → Create**: Plan type **Free**, Deployment source **Other**. Скопіюйте URL з Overview у `FRONTEND_URL` з кроку 4.

### 6. GitHub

**Settings → Secrets and variables → Actions** у репозиторії:

| Тип | Name | Value |
|---|---|---|
| Variable | `AZURE_WEBAPP_NAME` | назва Web App |
| Variable | `VITE_API_URL` | адреса API, наприклад `https://....azurewebsites.net`, без `/` в кінці |
| Secret | `AZURE_WEBAPP_PUBLISH_PROFILE` | вміст файлу з Web App → Overview → **Download publish profile** |
| Secret | `AZURE_STATIC_WEB_APPS_API_TOKEN` | Static Web App → Overview → **Manage deployment token** |

Потім **Actions → Deploy backend → Run workflow** і те саме для **Deploy frontend**. Надалі деплой запускається після push у `main`.

### Якщо щось не працює

- **Логи API**: Web App → Monitoring → **Log stream**.
- **Помилка CORS у браузері**: `FRONTEND_URL` не збігається з адресою фронтенду.
- **API не стартує**: перевірте `DATABASE_URL` і доступ до бази в Networking.

### Прибрати за собою

**Resource groups → `receipts-rg` → Delete resource group**. Це безповоротно видаляє всі ресурси проєкту, включно з базою і фото.
