# SpendWise architecture

SpendWise keeps the browser application and API in separate folders. React renders pages and charts; the Express server validates requests, checks the signed-in user, and reads or writes MongoDB through Mongoose.

```text
Browser (React + Vite)
  ├─ pages, forms, charts, theme and toast messages
  └─ Axios sends JSON and the HttpOnly session cookie
       ↓
Express API
  ├─ Helmet, restricted CORS, JSON parsing and auth rate limit
  ├─ route → authentication middleware → controller
  └─ Mongoose models → MongoDB
```

## Request example

When a person saves an expense, the form checks the values and calls the transaction service. Axios sends `POST /api/transactions`. The route requires a valid session. The controller takes the owner ID from that session, checks that the selected account belongs to the same user, and creates the record. The API responds with the saved record; the React provider refreshes its state and the page displays a success toast. If anything fails, the error middleware sends a safe message and the UI keeps the saved data truthful.

## Main folders

- `client/src/pages`: dashboard, transactions, accounts, recurring schedules, profile, and landing page.
- `client/src/components`: shared forms, charts, budget and goal panels, dialogs, filters, and loading states.
- `client/src/context`: session and transaction state shared by pages.
- `client/src/services`: Axios calls grouped by feature.
- `server/routes`: URL and HTTP-method definitions.
- `server/middleware`: session checks, security setup, and error responses.
- `server/controllers`: validation and database actions.
- `server/models`: MongoDB document shapes and validation.
- `server/scripts/seed.js`: repeatable demo data for the named demo user.
- `server/test`: API tests using Jest and Supertest.

## Ownership and security

The server verifies the JWT from the HttpOnly cookie (or an Authorization bearer token) and loads the user. Controllers include that user ID in every private database query. This means changing an ID in a URL does not expose another person's records. Passwords are bcrypt hashes; logout and password change invalidate older tokens using a user token version. Helmet adds security headers, CORS accepts configured browser origins, and auth routes limit repeated attempts.

## Analytics and balances

The dashboard requests the signed-in user's transactions and uses them to show monthly totals, a category donut, six months of income/expense bars, and a balance trend. Budget and savings-goal documents are scoped to the same user. Account balances are calculated from an account's opening balance and its income minus expenses, so the balance is based on the transaction history.

## Recurring transactions

Each recurring schedule stores its owner, account, amount, frequency, and next date. A daily `node-cron` job checks schedules; the signed-in user can also request a due check for a demo. Each generated transaction is a normal transaction linked to its schedule and scheduled date, so it appears in history and analytics. An index prevents the same schedule/date pair from being stored twice.
