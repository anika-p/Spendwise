# Testing SpendWise with Postman

## Prepare

1. Start MongoDB and the API using the project README. The health URL is `http://localhost:5011/api/health`.
2. Import `server/postman/SpendWise.postman_collection.json` into Postman.
3. Keep Postman's cookie jar enabled. Login/register returns an HttpOnly session cookie that Postman uses for protected calls.
4. Requests are grouped into Authentication, transaction operations, Accounts and planning, and Recurring schedules. Collection variables hold example IDs for follow-up calls.

You can register a fresh account with the collection's example values or first run `npm run seed` in `server` and use `demo@spendwise.local` / `SpendWiseDemo123!` in the Login request. Do not run registration again for the seeded email.

## Suggested walkthrough

1. Register or log in. Run **Get my profile** to confirm the session.
2. Run **List transactions**. It returns a paginated object with `data` and `pagination`; the URL demonstrates page, page size, and sorting. Try adding `search`, `type`, `category`, `dateFrom`, `dateTo`, `minAmount`, `maxAmount`, or `accountId` query values.
3. Create a transaction, then get it by ID, update it, and delete it. The create request saves its returned ID in `transactionId`.
4. Run **Export filtered transactions CSV**. Postman shows the CSV response; it uses the same date-range style as the list filters.
5. Run **List accounts and balances**, then **Create bank account**. Its ID is saved for the recurring demo.
6. Get and save a monthly budget. List goals, create a goal, update its saved amount, then delete it.
7. Create a future recurring expense using the saved account, pause and resume its schedule, then delete the schedule. **Check due schedules now** runs any currently due schedules for this signed-in user.
8. Delete the empty Postman-created account if it has no transactions. The collection deliberately deletes the recurring schedule before the account.
9. Update profile or change password if needed, and run logout at the end. A logged-out protected request should return 401.

## Expected security and validation results

- No session: protected endpoint returns 401.
- Invalid transaction ID format: 400. Valid but missing/other user's ID: 404.
- Invalid transaction field or amount/date range: 400 with a readable message.
- Another user's record ID: 404, so the API does not disclose that another person's data exists.
- Deleting an account with transaction history: 409; the Cash starter account cannot be removed.
- Repeated sign-in attempts can return 429 due to the authentication rate limit.

For all paths and request fields, see [API.md](API.md). Automated server checks run with `npm test` in `server`; they use and clear only the isolated `spendwise_test` database.
