// TransactionForm.jsx: the form for adding OR editing a transaction
import { useState, useRef, useEffect } from "react"; // NEW: useRef, useEffect
import { CATEGORIES } from "../utils/constants";
import { getToday } from "../utils/helpers";
import { getAccounts } from "../services/accountService";

function TransactionForm({ onSubmit, onCancel, initialData }) {
  const isEditing = Boolean(initialData);

  const [formData, setFormData] = useState({
    description: initialData?.description ?? "",
    amount: initialData?.amount ?? "",
    type: initialData?.type ?? "Expense",
    category: initialData?.category ?? "Food",
    date: initialData?.date ?? getToday(),
    notes: initialData?.notes ?? "",
    accountId: initialData?.accountId?._id || initialData?.accountId || "",
  });
  const [accounts, setAccounts] = useState([]);

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  // NEW: useRef makes a "handle" we can attach to an HTML element.
  // Changing a ref does NOT redraw the screen (unlike state).
  const descriptionRef = useRef(null);

  // NEW: when the form first appears, put the cursor in the Description field.
  // descriptionRef.current is the real <input> element in the page.
  useEffect(() => {
    descriptionRef.current.focus();
    getAccounts().then((items) => {
      setAccounts(items);
      setFormData((current) => ({ ...current, accountId: current.accountId || items[0]?._id || "" }));
    }).catch(() => setServerError("Could not load your accounts."));
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData({ ...formData, [name]: value });
    setErrors((current) => ({ ...current, [name]: "" }));
    setServerError("");
  }

  function validate() {
    const newErrors = {};

    if (formData.description.trim() === "") {
      newErrors.description = "Description is required.";
    } else if (formData.description.trim().length < 3) {
      newErrors.description = "Description must be at least 3 characters.";
    }

    if (formData.amount === "") {
      newErrors.amount = "Amount is required.";
    } else if (Number(formData.amount) <= 0) {
      newErrors.amount = "Amount must be greater than 0.";
    }

    if (formData.date === "") {
      newErrors.date = "Please choose a date.";
    }

    return newErrors;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const newErrors = validate();
    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    setServerError("");
    setSaving(true);
    try {
      await onSubmit({
        description: formData.description.trim(),
        amount: Number(formData.amount),
        type: formData.type,
        category: formData.category,
        date: formData.date,
        notes: formData.notes.trim(),
        accountId: formData.accountId,
      });
    } catch (error) {
      setErrors(error.fieldErrors || {});
      setServerError(error.message || "Could not save this transaction.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="card form-card">
      <h2 className="form-title">{isEditing ? "Edit Transaction" : "Add Transaction"}</h2>

      <form onSubmit={handleSubmit} noValidate>
        {serverError && <div className="error-banner" role="alert">{serverError}</div>}
        <div className="form-grid">
          <div className="form-group full-width">
            <label htmlFor="description">Description</label>
            <input
              id="description"
              name="description"
              type="text"
              placeholder="e.g. Groceries"
              value={formData.description}
              onChange={handleChange}
              ref={descriptionRef} /* NEW: attaches the ref to this input */
              className={errors.description ? "input-error" : ""}
            />
            {errors.description && <span className="error-text">{errors.description}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="amount">Amount (₹)</label>
            <input
              id="amount"
              name="amount"
              type="number"
              placeholder="0"
              value={formData.amount}
              onChange={handleChange}
              className={errors.amount ? "input-error" : ""}
            />
            {errors.amount && <span className="error-text">{errors.amount}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="type">Type</label>
            <select id="type" name="type" value={formData.type} onChange={handleChange}>
              <option value="Expense">Expense</option>
              <option value="Income">Income</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="category">Category</label>
            <select id="category" name="category" value={formData.category} onChange={handleChange}>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="accountId">Account</label>
            <select id="accountId" name="accountId" value={formData.accountId}
              onChange={handleChange} required>
              {accounts.map((account) => <option key={account._id} value={account._id}>{account.name} ({account.type})</option>)}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="date">Date</label>
            <input
              id="date"
              name="date"
              type="date"
              value={formData.date}
              onChange={handleChange}
              className={errors.date ? "input-error" : ""}
            />
            {errors.date && <span className="error-text">{errors.date}</span>}
          </div>

          <div className="form-group full-width">
            <label htmlFor="notes">Notes (optional)</label>
            <textarea
              id="notes"
              name="notes"
              rows="2"
              placeholder="Anything you want to remember"
              value={formData.notes}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={saving}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Saving..." : isEditing ? "Update Transaction" : "Save Transaction"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default TransactionForm;
