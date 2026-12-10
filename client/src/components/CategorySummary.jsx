// CategorySummary.jsx: one bar per spending category
import { formatCurrency } from "../utils/helpers";

// "categories" is the list produced by calculateCategorySummary()
function CategorySummary({ categories }) {
  return (
    <div className="card category-card">
      <h2 className="section-title">Spending by Category</h2>

      {/* Conditional rendering: message if there are no expenses */}
      {categories.length === 0 ? (
        <p className="empty-state">No expenses recorded yet.</p>
      ) : (
        <div className="category-list">
          {categories.map((c) => (
            <div key={c.category} className="category-row">
              <div className="category-header">
                <span className="category-name">{c.category}</span>
                <span className="category-amount">
                  {formatCurrency(c.amount)}
                  <span className="category-percent"> ({c.percent.toFixed(0)}%)</span>
                </span>
              </div>

              <div className="bar-track">
                {/* Inline style: the width is calculated, so it can't live in the CSS file */}
                <div className="bar-fill" style={{ width: `${c.percent}%` }}></div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default CategorySummary;