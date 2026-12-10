// TransactionFilters.jsx: search box and filter dropdowns.
// It does not keep its own state. The parent owns the filters and passes them in.
import { Search, X } from "lucide-react";
import { CATEGORIES } from "../utils/constants";

// filters  = the current values (an object)
// onChange = function to call when a value changes
// onClear  = function to call to reset everything
// isActive = true when at least one filter is being used
function TransactionFilters({ filters, onChange, onClear, isActive }) {
  // Same trick as the form: one handler, the "name" tells us which filter changed
  function handleChange(event) {
    const { name, value } = event.target;
    onChange({ ...filters, [name]: value });
  }

  return (
    <div className="card filter-card">
      <div className="filter-grid">
        <div className="form-group search-group">
          <label htmlFor="search">Search</label>
          <div className="search-box">
            <Search size={18} />
            <input
              id="search"
              name="search"
              type="text"
              placeholder="Search by description..."
              value={filters.search}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="filter-type">Type</label>
          <select id="filter-type" name="type" value={filters.type} onChange={handleChange}>
            <option value="All">All types</option>
            <option value="Income">Income</option>
            <option value="Expense">Expense</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="filter-category">Category</label>
          <select
            id="filter-category"
            name="category"
            value={filters.category}
            onChange={handleChange}
          >
            <option value="All">All categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="filter-from">From date</label>
          <input id="filter-from" name="dateFrom" type="date" value={filters.dateFrom} onChange={handleChange} />
        </div>
        <div className="form-group">
          <label htmlFor="filter-to">To date</label>
          <input id="filter-to" name="dateTo" type="date" value={filters.dateTo} onChange={handleChange} />
        </div>
        <div className="form-group">
          <label htmlFor="filter-min">Minimum amount (₹)</label>
          <input id="filter-min" name="minAmount" type="number" min="0" step="1" value={filters.minAmount} onChange={handleChange} />
        </div>
        <div className="form-group">
          <label htmlFor="filter-max">Maximum amount (₹)</label>
          <input id="filter-max" name="maxAmount" type="number" min="0" step="1" value={filters.maxAmount} onChange={handleChange} />
        </div>
        <div className="form-group">
          <label htmlFor="filter-sort">Sort by</label>
          <select id="filter-sort" name="sortBy" value={filters.sortBy} onChange={handleChange}>
            <option value="date">Date</option><option value="amount">Amount</option>
            <option value="description">Description</option><option value="category">Category</option>
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="filter-order">Sort order</label>
          <select id="filter-order" name="sortOrder" value={filters.sortOrder} onChange={handleChange}>
            <option value="desc">Newest / highest first</option><option value="asc">Oldest / lowest first</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="filter-month">Month</label>
          <input
            id="filter-month"
            name="month"
            type="month"
            value={filters.month}
            onChange={handleChange}
          />
        </div>
      </div>

      {/* Show the Clear button only when a filter is active */}
      {isActive && (
        <button type="button" className="btn btn-secondary clear-btn" onClick={onClear}>
          <X size={16} />
          Clear filters
        </button>
      )}
    </div>
  );
}

export default TransactionFilters;
