// helpers.js: small reusable functions used in many places

// Turns 50000 into "₹50,000" (Indian number format)
export function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

// Turns "2026-10-05" into "05 Oct 2026"
export function formatDate(dateString) {
  // split("-") breaks "2026-10-05" into ["2026", "10", "05"]
  const [year, month, day] = dateString.split("-");
  // Months in JavaScript start at 0, so we subtract 1
  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// Goes through all transactions and calculates the dashboard numbers
export function calculateTotals(transactions) {
  const now = new Date();
  const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`; // e.g. "2026-10"

  // filter() keeps only the items that match a condition
  // reduce() adds them all up into one number
  const income = transactions
    .filter((t) => t.type === "Income")
    .reduce((sum, t) => sum + t.amount, 0);

  const expense = transactions
    .filter((t) => t.type === "Expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlyExpense = transactions
    .filter((t) => t.type === "Expense" && t.date.startsWith(thisMonth))
    .reduce((sum, t) => sum + t.amount, 0);

  return { income, expense, balance: income - expense, monthlyExpense };
}

// Returns today's date as "2026-10-21", the format a date input needs
export function getToday() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Groups expenses by category and works out each category's share of the total.
// Returns a list like: [{ category: "Shopping", amount: 3200, percent: 31.5 }, ...]
export function calculateCategorySummary(transactions) {
  // Only expenses count as "spending"
  const expenses = transactions.filter((t) => t.type === "Expense");

  const totalSpent = expenses.reduce((sum, t) => sum + t.amount, 0);

  // Step 1: add up the amounts per category, e.g. { Food: 2400, Travel: 850 }
  const totalsByCategory = {};
  expenses.forEach((t) => {
    // If this category isn't in the object yet, start from 0
    totalsByCategory[t.category] = (totalsByCategory[t.category] || 0) + t.amount;
  });

  // Step 2: turn the object into a list of small objects
  // Object.entries({ Food: 2400 }) gives [["Food", 2400]]
  const summary = Object.entries(totalsByCategory).map(([category, amount]) => ({
    category,
    amount,
    percent: totalSpent === 0 ? 0 : (amount / totalSpent) * 100,
  }));

  // Step 3: sort so the biggest category comes first
  summary.sort((a, b) => b.amount - a.amount);

  return summary;
}