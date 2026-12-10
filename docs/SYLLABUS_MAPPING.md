# CA206B Web Development syllabus mapping

This mapping follows the [CA206B Web Development outline in the KIET MCA II Year Autonomous 2024–26 course booklet](https://www.kiet.edu/uploads/deanA/20082025mca.pdf) (pages 5–6). Course codes are institution-specific; compare these unit titles with your department's current outline if it uses a different CA206B version. The mapping describes what SpendWise actually demonstrates.

## Unit 1 — Introduction to React Fundamentals

The outline covers React, rendering, JSX, lists, conditional rendering, functional components, props, events, component composition, styling, and forms.

- JSX and functional page/components: `client/src/App.jsx`, `client/src/pages/`.
- Reusable components and props: `client/src/components/SummaryCard.jsx`, `DashboardCharts.jsx`, and `TransactionForm.jsx`.
- Lists, conditional states, forms, and event handling: transaction, account, budget, and savings-goal components under `client/src/components/`.
- Responsive styling and theme variables: `client/src/index.css` and `client/src/App.css`.

## Unit 2 — React Router and Hooks

The outline covers BrowserRouter, Routes, Route, links, nested/dynamic routes, query strings, lazy routing, and React hooks including state, effect, context, reducer, callback, memo, and ref.

- Router entry and routes: `client/src/main.jsx` and `client/src/App.jsx`.
- Protected navigation and page access: `client/src/components/ProtectedLayout.jsx`.
- Shared session and transaction state: `client/src/context/AuthProvider.jsx` and `TransactionProvider.jsx`.
- Hook examples: `useState` in pages/forms, `useEffect` for loading data, `useContext` for shared providers, and reducer/callback/memo in the transaction provider.
- Lazy-loaded chart component: `client/src/pages/Dashboard.jsx`.

## Unit 3 — RESTful API Calls with React

The outline covers REST services, JSON, Fetch/Axios, GET/POST/PUT/DELETE, and form-to-API workflows.

- Axios base setup and cookie sending: `client/src/services/api.js`.
- Feature-specific API functions: `client/src/services/authService.js`, `transactionService.js`, `accountService.js`, `planningService.js`, and `recurringService.js`.
- Forms send JSON to create/update resources; the UI refreshes only after a successful response.
- The browser communicates with the separately running Express API rather than writing directly to MongoDB.

## Unit 4 — Introduction to Node.js

The outline covers Node/npm setup, a Node server, HTTP requests/responses, Express routes, asynchronous JavaScript, callbacks/promises, and file I/O.

- Node ES module API startup: `server/server.js`.
- Express routing and request handling: `server/routes/` and `server/controllers/`.
- Async database/API work uses `async`/`await` and promises.
- API CSV export demonstrates server-created downloadable file content; this application does not need persistent user-uploaded file I/O.

## Unit 5 — REST APIs with Node and Express

The outline covers REST principles, methods/status codes, Express endpoints/middleware/errors, logging/debugging, MongoDB/Mongoose, Postman, database connectivity, and CRUD.

- Routes, middleware, controllers, and error responses: `server/routes/`, `server/middleware/`, and `server/controllers/`.
- Mongoose models and MongoDB setup: `server/models/` and `server/config/db.js`.
- CRUD and filtering: `server/controllers/transactionController.js`.
- API manual requests: `server/postman/SpendWise.postman_collection.json` and `docs/POSTMAN_TESTING.md`.
- Automated API checks: `server/test/api.test.js` uses Jest and Supertest.
- API guide: `docs/API.md`.

## Beyond the listed course topics

- JWT sessions, bcrypt password hashing, token revocation, per-user data ownership, Helmet, auth rate limits, and restricted CORS.
- Recharts analytics, monthly category budgets, budget alerts, savings goals, and smart spending summaries.
- Server-side pagination, sorting, search, ranges, and CSV export.
- Multiple account balances and scheduled recurring transactions with duplicate protection.
- Responsive/dark-mode UI, accessible dialogs, toast feedback, skeleton loading, seed data, and isolated automated tests.

These additional features extend the Web Development project; they are presented as project work beyond the named unit topics.
