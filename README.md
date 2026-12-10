# SpendWise — Personal Finance Management System

SpendWise is a full-stack personal finance app for recording income and expenses, understanding spending patterns, planning budgets and savings goals, and tracking multiple accounts. It is built as a final-year project with a separate React client and Express/MongoDB server.

## Problem statement

People often track spending in scattered notes or spreadsheets, making it hard to see where money goes, compare months, or remember regular payments. SpendWise puts transactions and planning tools in one private dashboard so a user can review activity and make informed choices.

## Features

- Account registration, login/logout, profile editing, and password changes.
- Per-user protected data with bcrypt password hashes, HttpOnly JWT cookies, token revocation, Helmet, auth rate limits, and restricted CORS.
- Dashboard summary, category donut, six-month income/expense chart, balance trend, month selector, and spending insights.
- Monthly category budgets with progress and 80%/100% alerts; savings goals with progress tracking.
- Search, sorting, server-side pagination, date/amount/category/type/account filters, and CSV export.
- Cash, bank, and card accounts with opening and calculated balances.
- Weekly/monthly recurring income or expense schedules.
- Responsive navigation, dark/light themes, accessible confirmation dialogs, loading placeholders, empty states, and toast feedback.

## Technology

- Client: React, Vite, React Router, Axios, Recharts, Lucide icons, React Hot Toast, CSS.
- Server: Node.js, Express, Mongoose, MongoDB, JWT, bcryptjs, Helmet, express-rate-limit, node-cron.
- Quality tools: Jest, Supertest, Postman.

## Public demo portal

This repository includes a free Render deployment setup. Click the button to create the hosted app and follow [the deployment guide](docs/DEPLOYMENT.md) to connect a free MongoDB Atlas database:

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/anika-p/Spendwise)

Render provides the public URL after deployment. Open that URL followed by `/login` to reach the sign-in portal. The `localhost` address in the local setup below works only on the computer running the app; it is not a public login link.

Demo credentials for the hosted sample account are `demo@spendwise.local` / `SpendWiseDemo123!`. This is a shared public demo account with sample data only. Anyone can edit its demo records; do not put real financial or personal data in it.

## Project layout

```text
SpendWise/
├── client/                 React user interface
├── server/                 Express API and database models
│   ├── controllers/        Feature request logic
│   ├── models/             MongoDB document shapes
│   ├── routes/             API endpoints
│   ├── scripts/seed.js     Demo user and six months of sample data
│   ├── test/               Backend API tests
│   └── postman/            Importable Postman collection
└── docs/                   API, architecture, syllabus, Postman, viva
```

## Start locally (free)

Prerequisites: Node.js/npm. This project includes a local MongoDB Community Server binary for this Mac. No paid service is required for a local demo.

In Terminal 1, install and start the database and API:

```sh
cd ~/Desktop/SpendWise/server
npm install
npm run db:start
npm run dev
```

In Terminal 2, start the client:

```sh
cd ~/Desktop/SpendWise/client
npm install
npm run dev
```

Open the local Vite address, usually [http://localhost:5173](http://localhost:5173). This URL is for your own computer only. The client defaults to `http://localhost:5011/api` if no client environment file is present. Port 5011 avoids older local API processes that may still occupy 5001. Do not overwrite an existing `.env` file. If configuration is needed, use the safe `.env.example` as a reference and enter private values locally. Never share environment values.

The API uses an in-memory random JWT key if none is provided to the process. This keeps local setup simple; after restarting the API, sign in again. For deployment, set private stable values in the hosting provider's environment settings. See [API reference](docs/API.md) and [architecture](docs/ARCHITECTURE.md).

## Demo account and sample data

To create a ready-made presentation account, ensure the local database is running, then in `server` run `npm run seed`.

- Email: `demo@spendwise.local`
- Password: `SpendWiseDemo123!`

The script resets and recreates records only for this exact demo email, then adds two accounts, 24 transactions across six months, current-month budgets, one savings goal, and one upcoming recurring schedule. Re-running it refreshes this demo account. Avoid running it against a database that already uses that demo email for personal data.

## Test the API

With the local MongoDB server running, run from `server`:

```sh
npm test
```

The tests use the separate local `spendwise_test` database, then clear that test database. They cover registration/password security/session revocation, sign-in protection, per-user ownership, transaction CRUD, pagination, sorting, CSV export, and invalid filters. They do not use your main app database.

## API and project guides

- [API endpoint reference](docs/API.md)
- [Free public deployment guide](docs/DEPLOYMENT.md)
- [Request flow and architecture](docs/ARCHITECTURE.md)
- [Postman testing walkthrough](docs/POSTMAN_TESTING.md)
- [CA206B syllabus mapping](docs/SYLLABUS_MAPPING.md)
- [93 short viva questions and answers](docs/VIVA_QUESTIONS.md)

Stop local MongoDB after your presentation from `server` using `npm run db:stop`.
