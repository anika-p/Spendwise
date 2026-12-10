// BudgetPanel.jsx: set monthly category limits and compare them with real spending.
import { useEffect, useState } from "react";
import { CATEGORIES } from "../utils/constants";
import { formatCurrency } from "../utils/helpers";
import { getBudgets, saveBudget } from "../services/planningService";

const budgetCategories = CATEGORIES.filter((category) => category !== "Salary");

function BudgetPanel({ month, spendingByCategory }) {
  const [budgets, setBudgets] = useState([]);
  const [category, setCategory] = useState("Food");
  const [limit, setLimit] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getBudgets(month)
      .then((items) => { if (active) setBudgets(items); })
      .catch(() => { if (active) setError("Could not load budgets. Try again later."); });
    return () => { active = false; };
  }, [month]);

  async function handleSave(event) {
    event.preventDefault();
    setMessage("");
    setError("");
    try {
      const saved = await saveBudget({ month, category, monthlyLimit: Number(limit) });
      setBudgets((current) => [...current.filter((item) => item.category !== saved.category), saved]
        .sort((a, b) => a.category.localeCompare(b.category)));
      setLimit("");
      setMessage(`${saved.category} budget saved.`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not save that budget.");
    }
  }

  return (
    <section className="card plan-card" aria-labelledby="budgets-heading">
      <div className="section-heading">
        <div><p className="eyebrow">MONTHLY PLAN</p><h2 id="budgets-heading">Category budgets</h2></div>
        <span className="muted-copy">{month}</span>
      </div>
      {error && <p className="error-banner" role="alert">{error}</p>}
      {message && <p className="success-message" role="status">{message}</p>}
      <form className="budget-form" onSubmit={handleSave}>
        <label>Category<select value={category} onChange={(event) => setCategory(event.target.value)}>
          {budgetCategories.map((item) => <option key={item}>{item}</option>)}
        </select></label>
        <label>Monthly limit (₹)<input type="number" min="1" step="1" required value={limit}
          onChange={(event) => setLimit(event.target.value)} placeholder="e.g. 5000" /></label>
        <button className="btn btn-primary" type="submit">Save budget</button>
      </form>
      {budgets.length === 0 ? <p className="empty-state">Set a category limit to track your monthly spending.</p> : (
        <div className="budget-list">
          {budgets.map((budget) => {
            const spent = spendingByCategory[budget.category] || 0;
            const percent = (spent / budget.monthlyLimit) * 100;
            const status = percent >= 100 ? "limit reached" : percent >= 80 ? "approaching limit" : "within budget";
            return <div className="budget-row" key={budget._id}>
              <div className="budget-heading"><strong>{budget.category}</strong>
                <span>{formatCurrency(spent)} / {formatCurrency(budget.monthlyLimit)}</span></div>
              <div className="progress-track" role="progressbar" aria-label={`${budget.category} budget used`}
                aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.min(Math.round(percent), 100)}>
                <div className={`progress-fill ${percent >= 100 ? "over" : percent >= 80 ? "near" : ""}`}
                  style={{ width: `${Math.min(percent, 100)}%` }} />
              </div>
              <p className={`budget-status ${percent >= 100 ? "over" : percent >= 80 ? "near" : ""}`}>
                {percent >= 80 ? `${status}: ${Math.round(percent)}% used` : `${Math.round(percent)}% used`}
              </p>
            </div>;
          })}
        </div>
      )}
    </section>
  );
}

export default BudgetPanel;
