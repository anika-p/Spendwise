// Dashboard.jsx: summary cards and the category breakdown
import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { TrendingUp, TrendingDown, Wallet, CalendarDays } from "lucide-react";
import SummaryCard from "../components/SummaryCard";
import CategorySummary from "../components/CategorySummary";
import BudgetPanel from "../components/BudgetPanel";
import SavingsGoals from "../components/SavingsGoals";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import { useTransactions } from "../context/TransactionContext";
import {
  calculateTotals,
  calculateCategorySummary,
  formatCurrency,
} from "../utils/helpers";

const DashboardCharts = lazy(() => import("../components/DashboardCharts"));

function Dashboard() {
  // Read the shared list from context (no props!)
  const { transactions, loading, error, reload } = useTransactions();
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
  });

  // useEffect runs after the page is drawn. [] means "only once, when the page opens".
  useEffect(() => {
    document.title = "Dashboard | SpendWise";
  }, []);

  // useMemo: recalculate ONLY when "transactions" changes
  const { income, expense, balance, monthlyExpense } = useMemo(
    () => calculateTotals(transactions),
    [transactions]
  );
  const categories = useMemo(() => calculateCategorySummary(transactions), [transactions]);

  // A month input stores its value as YYYY-MM, which is also easy to compare with transaction dates.
  const monthAnalytics = useMemo(() => {
    const [year, month] = selectedMonth.split("-").map(Number);
    const firstMonth = new Date(year, month - 6, 1);
    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(firstMonth.getFullYear(), firstMonth.getMonth() + index, 1);
      return {
        key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`,
        label: date.toLocaleDateString("en-IN", { month: "short" }),
      };
    });
    const totals = months.map((item) => {
      const monthItems = transactions.filter((transaction) => transaction.date.startsWith(item.key));
      return {
        ...item,
        income: monthItems.filter((transaction) => transaction.type === "Income").reduce((sum, item) => sum + item.amount, 0),
        expense: monthItems.filter((transaction) => transaction.type === "Expense").reduce((sum, item) => sum + item.amount, 0),
      };
    });
    const startKey = months[0].key;
    let runningBalance = transactions
      .filter((item) => item.date < `${startKey}-01`)
      .reduce((sum, item) => sum + (item.type === "Income" ? item.amount : -item.amount), 0);
    const balances = totals.map((item) => {
      runningBalance += item.income - item.expense;
      return { ...item, balance: runningBalance };
    });
    const selectedItems = transactions.filter((item) => item.date.startsWith(selectedMonth));
    const selectedExpenses = selectedItems.filter((item) => item.type === "Expense");
    const selectedExpense = selectedExpenses.reduce((sum, item) => sum + item.amount, 0);
    const [selectedYear, selectedNumber] = selectedMonth.split("-").map(Number);
    const dayCount = new Date(selectedYear, selectedNumber, 0).getDate();
    const today = new Date();
    const elapsedDays = today.getFullYear() === selectedYear && today.getMonth() + 1 === selectedNumber
      ? today.getDate() : dayCount;
    const previous = totals.find((item, index) => index === 4)?.expense ?? 0;
    const categoryTotals = {};
    selectedExpenses.forEach((item) => { categoryTotals[item.category] = (categoryTotals[item.category] || 0) + item.amount; });
    const donut = Object.entries(categoryTotals).map(([name, value]) => ({ name, value }));
    const topCategory = [...donut].sort((a, b) => b.value - a.value)[0];
    const change = previous === 0 ? (selectedExpense > 0 ? null : 0) : ((selectedExpense - previous) / previous) * 100;
    return {
      totals,
      balances,
      donut,
      selectedExpense,
      averageDaily: elapsedDays ? selectedExpense / elapsedDays : 0,
      topCategory,
      change,
      spendingByCategory: categoryTotals,
    };
  }, [selectedMonth, transactions]);

  const selectedMonthLabel = new Date(`${selectedMonth}-01T00:00:00`).toLocaleDateString("en-IN", { month: "long", year: "numeric" });

  return (
    <div>
      <h1 className="page-title">Dashboard</h1>

      {error && <ErrorMessage message={error} onRetry={() => reload().catch(() => {})} />}
      {loading ? (
        <Loader label="Loading your dashboard…" variant="dashboard" />
      ) : error && transactions.length === 0 ? null : (
        <>
          {transactions.length === 0 && !error && (
            <p className="empty-state">
              No transactions yet. Add one from the Transactions page.
            </p>
          )}
          <div className="summary-grid">
            <SummaryCard title="Total Income" value={formatCurrency(income)} icon={TrendingUp} color="green" />
            <SummaryCard title="Total Expenses" value={formatCurrency(expense)} icon={TrendingDown} color="red" />
            <SummaryCard title="Balance" value={formatCurrency(balance)} icon={Wallet} color="purple" />
            <SummaryCard title="This Month's Spending" value={formatCurrency(monthlyExpense)} icon={CalendarDays} color="orange" />
          </div>

          <Suspense fallback={<Loader label="Loading charts…" variant="dashboard" />}>
            <DashboardCharts month={selectedMonth} onMonthChange={setSelectedMonth}
              analytics={monthAnalytics} monthLabel={selectedMonthLabel} />
          </Suspense>

          <BudgetPanel month={selectedMonth} spendingByCategory={monthAnalytics.spendingByCategory} />
          <SavingsGoals />

          <CategorySummary categories={categories} />
        </>
      )}
    </div>
  );
}

export default Dashboard;
