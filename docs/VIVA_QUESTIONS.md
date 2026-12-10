# SpendWise viva questions and short answers

## Unit 1 — Web and JavaScript basics

1. **What is SpendWise?** It is a personal expense tracker for recording income and expenses.
2. **What does HTML do in a web application?** It describes the structure and meaning of page content.
3. **What is CSS used for?** CSS controls how page elements look and how they are arranged.
4. **What is responsive design?** It adjusts the layout so a page remains usable on different screen sizes.
5. **What is JavaScript used for here?** It responds to user actions, processes transaction data, and updates the interface.
6. **What is JSX?** JSX is JavaScript syntax that lets React components describe interface elements.
7. **What does `map()` do in this project?** It turns each transaction or category into a rendered element.
8. **What does `filter()` do?** It returns only the array items that match a condition, such as a selected transaction type.
9. **What does `reduce()` do in the dashboard?** It adds transaction amounts to calculate totals.
10. **Why is `formatCurrency()` reusable?** It applies the same Indian rupee formatting wherever an amount is shown.

## Unit 2 — React components and forms

11. **What is a React component?** It is a reusable function that returns part of the user interface.
12. **What is a prop?** A prop is data or a function passed from a parent component to a child.
13. **Give an example of a prop in SpendWise.** Dashboard passes a title, value, icon, and color to SummaryCard.
14. **Why use a reusable SummaryCard?** It avoids repeating the same card structure for each dashboard total.
15. **What is conditional rendering?** It shows different interface elements based on a condition, such as an empty list.
16. **Why does a mapped list need a `key`?** React uses the key to identify each item when the list changes.
17. **What is a controlled input?** React state supplies its value, and an event handler updates that state.
18. **How does the form handle validation?** It checks required values before sending them to the API.
19. **Why does the form also show server validation errors?** The server is the final authority and can reject data the browser accepts.
20. **What does `useRef` do in the transaction form?** It gives the component a reference to the description input so it can focus it.

## Unit 3 — React state, hooks, routing, and Axios

21. **What is state?** State is data a component remembers and uses to render the interface.
22. **What is `useState` used for here?** It stores form values, filters, and saving or error status.
23. **What does `useEffect` do in the provider?** It loads saved transactions when the provider is first mounted.
24. **Why use React Router?** It changes between dashboard and transaction pages without a full browser reload.
25. **What is React Context?** Context shares values with components without passing props through every layer.
26. **What is `useReducer`?** It updates state by sending named actions to one reducer function.
27. **Name the reducer actions used here.** `SET`, `ADD`, `UPDATE`, and `DELETE`.
28. **Why use `useCallback`?** It keeps the same function reference between renders when its dependencies do not change.
29. **Why use `useMemo`?** It reuses a calculated value until the data it depends on changes.
30. **What is Axios doing?** Axios sends HTTP requests from the React client to the Express API.
31. **Where is the API address configured?** In `client/.env` as `VITE_API_URL`.
32. **Why update React state only after a successful API request?** The screen should reflect saved database changes, not an operation that failed.

## Unit 4 — Node.js, Express, REST, and middleware

33. **What is Node.js?** It lets JavaScript run outside the browser, including on a server.
34. **What is Express?** Express is a Node.js framework for defining web routes and middleware.
35. **What is a REST API?** It exposes resources through URLs and standard HTTP methods.
36. **What is the difference between GET and POST?** GET reads data; POST creates a new record.
37. **What are PUT and DELETE used for?** PUT updates a record, and DELETE removes it.
38. **What does middleware do?** Middleware runs during a request and can prepare, check, or handle it.
39. **Why is `express.json()` needed?** It reads JSON request bodies and makes the values available in `req.body`.
40. **Why is CORS enabled?** The browser client and API use different local origins, so CORS permits the client request.
41. **What is a controller?** A controller contains the work for handling a particular API request.
42. **Why separate routes and controllers?** Routes define URLs and methods; controllers implement the request behavior.

## Unit 5 — MongoDB, Mongoose, and testing

43. **What is MongoDB?** It is a document database that stores records in collections.
44. **What is Mongoose?** It is a library that connects Node.js to MongoDB and provides schemas and models.
45. **What is a schema?** It defines a document's fields and validation rules.
46. **What is a model?** A model is the Mongoose interface used to create, find, update, and delete documents.
47. **What is `_id`?** It is MongoDB's unique identifier for a document.
48. **Why does PUT use `runValidators: true`?** It asks Mongoose to apply schema validation to updated values.
49. **What do HTTP status codes 200, 201, 400, and 404 mean here?** They mean success, created, invalid request data, and record not found.
50. **What does the error middleware do?** It returns readable JSON for known errors and a safe generic message for unexpected failures.
51. **What is Postman used for?** It sends API requests manually so endpoint behavior can be checked without the React interface.
52. **How does the app keep data after a browser refresh?** The records are stored in MongoDB and fetched again when the React provider mounts.

## Features, security, and project practice

53. **What problem does SpendWise solve?** It puts personal income, spending, and simple financial plans in one place.
54. **What is a dashboard?** It is a summary screen that helps the user understand important information quickly.
55. **What does the category donut chart show?** It shows how expenses are divided across categories for the selected month.
56. **Why show six months on a bar chart?** It helps compare income and expenses over time.
57. **What is a balance trend?** It is a view of how the user's running balance changes over time.
58. **What is a month-over-month comparison?** It compares a selected month's result with the previous month.
59. **What is a top spending category?** It is the category with the highest expense total in the selected period.
60. **What is average daily spending?** It is the period's expenses divided by the number of days in that month.
61. **What is a budget?** It is a planned spending limit for one category and month.
62. **What does an 80% budget alert mean?** It tells the user that most of the planned category amount has been used.
63. **What does a 100% budget alert mean?** It tells the user that spending has reached or passed the limit.
64. **What is a savings goal?** It is a target amount the user wants to save for a purpose.
65. **How is a goal's progress shown?** The saved amount is compared with its target amount.
66. **Why have separate accounts?** They let the user organize money held as cash, in a bank, or on a card.
67. **How is an account balance calculated?** Opening balance plus income minus expenses recorded for that account.
68. **What is server-side pagination?** The server returns one requested page instead of sending every matching record.
69. **Why is search performed on the server?** It can find matching records across the full stored set, not only the visible page.
70. **What can the transaction filters narrow down?** Results can be narrowed by dates, amounts, type, category, account, and description.
71. **What is CSV export?** It downloads matching transaction rows in a format spreadsheet programs can open.
72. **What is a recurring transaction?** It is a schedule that creates a regular income or expense record when due.
73. **What does pausing a schedule do?** It stops future automatic records until the schedule is resumed.
74. **Why is a generated recurring item also a normal transaction?** It can be searched, exported, counted in charts, and included in account balances.
75. **Why is the app split into client and server folders?** The interface and data/API work have clear separate responsibilities.
76. **What does JWT stand for?** JSON Web Token; SpendWise uses it to prove a signed-in session.
77. **Why use an HttpOnly cookie for the browser session?** Browser scripts cannot read that cookie directly, which reduces exposure to script-based theft.
78. **What is bcrypt used for?** It turns a password into a one-way hash for safer storage.
79. **What is token revocation in this app?** A token version changes on logout or password change, so older tokens stop working.
80. **Why use Helmet?** It adds HTTP response headers that improve common web security protections.
81. **Why limit repeated sign-in attempts?** It makes password guessing through repeated requests harder.
82. **What is CORS?** It is a browser rule that controls which website origins may call the API.
83. **What does ownership isolation mean?** A signed-in user can access only database records attached to that user's ID.
84. **Why return 404 for another user's record?** It avoids confirming that someone else's record exists.
85. **What is a Jest test?** It is an automated check that runs expected cases against code.
86. **What is Supertest used for?** It sends HTTP requests to the Express app in tests and checks the responses.
87. **What does the auth test verify?** It checks account creation, password hashing, session access, password change, and logout.
88. **What does the ownership test verify?** It confirms another account cannot read or change a user's transaction.
89. **Why use a separate test database?** Test records can be cleared without erasing the main project data.
90. **What is a seed script?** It creates predictable sample records for a demo or development run.
91. **What data does the SpendWise demo seed create?** A demo user, two accounts, six months of transactions, budgets, a goal, and a recurring schedule.
92. **What is Postman useful for during a viva?** It demonstrates API requests and responses independently from the visual interface.
93. **What would you improve next?** I would add recurring schedule options, stronger analytics, and deployment monitoring based on user feedback.
