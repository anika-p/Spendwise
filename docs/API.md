# SpendWise API reference

Base URL for local development: `http://localhost:5011/api`. The health check is `GET http://localhost:5011/api/health`. JSON endpoints accept and return JSON. CSV export returns a downloadable UTF-8 CSV.

## Sign-in and profile

| Method | Path | Purpose |
|---|---|---|
| POST | `/auth/register` | Create account and session (201) |
| POST | `/auth/login` | Sign in (200) |
| POST | `/auth/logout` | Revoke session (200) |
| GET | `/auth/me` | Read current profile (200) |
| PATCH | `/auth/profile` | Change name/email (200) |
| PATCH | `/auth/change-password` | Verify current password and change it (200) |

The browser stores the JWT in an HttpOnly cookie. API clients can send `Authorization: Bearer <token>`. Registration/login fields are `name`, `email`, and `password`; password change uses `currentPassword` and `newPassword`.

## Transactions

All transaction endpoints require sign-in. Create/update fields: `description`, positive `amount`, `type` (`Income` or `Expense`), `category`, `date` (`YYYY-MM-DD`), optional `notes`, and optional owned `accountId`.

| Method | Path | Purpose |
|---|---|---|
| GET | `/transactions` | Filtered, sorted, paginated list |
| GET | `/transactions?all=true` | Full matching list for dashboard calculations |
| GET | `/transactions/:id` | Read one owned transaction |
| POST | `/transactions` | Create (201) |
| PUT | `/transactions/:id` | Update (200) |
| DELETE | `/transactions/:id` | Delete (200) |
| GET | `/transactions/export.csv` | Download filtered CSV |

List query parameters: `page` (default 1), `limit` (default 10, maximum 100), `sortBy` (`date`, `amount`, `description`, `category`, `createdAt`), `sortOrder` (`asc` or `desc`), `search` (description text), `type`, `category`, `month` (`YYYY-MM`), `dateFrom`, `dateTo` (`YYYY-MM-DD`), `minAmount`, `maxAmount`, and `accountId`. CSV supports search, type, category, month, date range, amount range, and account. A normal list returns `{ "data": [...], "pagination": { "page", "limit", "total", "pages" } }`.

## Accounts, budgets and goals

| Method | Path | Purpose |
|---|---|---|
| GET / POST | `/accounts` | List balances / create account |
| DELETE | `/accounts/:id` | Delete an empty owned account (Cash starter account is protected) |
| GET | `/planning/budgets?month=YYYY-MM` | Read monthly budgets |
| PUT | `/planning/budgets` | Save a category limit: `{ month, category, monthlyLimit }` |
| GET / POST | `/planning/goals` | List / create savings goals |
| PATCH / DELETE | `/planning/goals/:id` | Update progress / delete owned goal |

Account creation uses `{ name, type, openingBalance }`; type is `Cash`, `Bank`, or `Card`. Goal creation uses `{ name, targetAmount, savedAmount, targetDate }`.

## Recurring schedules

| Method | Path | Purpose |
|---|---|---|
| GET | `/recurring` | List schedules and process due occurrences |
| POST | `/recurring` | Create schedule |
| POST | `/recurring/process-due` | Check due schedules now |
| PATCH | `/recurring/:id` | Pause/resume with `{ active: true|false }` |
| DELETE | `/recurring/:id` | Delete schedule; past transactions remain |

Create fields: `description`, positive `amount`, `type`, `category`, owned `accountId`, `frequency` (`Weekly` or `Monthly`), and `nextRun` (`YYYY-MM-DD`).

## Common responses

- `200`: successful read/update/delete; `201`: created.
- `400`: invalid input; `401`: sign-in is required or session is no longer valid; `404`: item does not exist for this user; `409`: account still has transactions; `429`: auth rate limit reached.
- Private records are always filtered by the signed-in user's ID. The server does not reveal whether another user's record exists.

Import `server/postman/SpendWise.postman_collection.json` to try these endpoints. Setup and test walkthrough: [POSTMAN_TESTING.md](POSTMAN_TESTING.md).
