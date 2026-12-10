// Accounts.jsx: create separate places for cash, bank, and card transactions.
import { useEffect, useState } from "react";
import { createAccount, deleteAccount, getAccounts } from "../services/accountService";
import { formatCurrency } from "../utils/helpers";
import ConfirmDialog from "../components/ConfirmDialog";
import toast from "react-hot-toast";

const EMPTY = { name: "", type: "Bank", openingBalance: "0" };

function Accounts() {
  const [accounts, setAccounts] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pendingDelete, setPendingDelete] = useState(null);

  useEffect(() => {
    document.title = "Accounts | SpendWise";
    getAccounts().then(setAccounts).catch(() => setError("Could not load accounts."));
  }, []);

  async function handleCreate(event) {
    event.preventDefault(); setError(""); setMessage("");
    try {
      const created = await createAccount({ ...form, openingBalance: Number(form.openingBalance) });
      setAccounts((current) => [...current, created]);
      toast.success("Account created.");
      setForm(EMPTY); setMessage("Account created.");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not create this account.");
    }
  }

  async function handleDelete() {
    if (!pendingDelete) return;
    setError("");
    try {
      await deleteAccount(pendingDelete._id);
      setAccounts((current) => current.filter((item) => item._id !== pendingDelete._id));
      toast.success("Account removed."); setPendingDelete(null);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not delete this account.");
    }
  }

  return <div>
    <ConfirmDialog open={Boolean(pendingDelete)} title="Remove this account?"
      message={pendingDelete ? `Remove “${pendingDelete.name}”? Accounts with transaction history cannot be removed.` : ""}
      confirmLabel="Remove account" onCancel={() => setPendingDelete(null)} onConfirm={handleDelete} />
    <div className="page-header"><div><p className="eyebrow">WHERE YOUR MONEY LIVES</p><h1 className="page-title">Accounts</h1></div></div>
    {error && <p className="error-banner" role="alert">{error}</p>}
    {message && <p className="success-message" role="status">{message}</p>}
    <section className="account-grid" aria-label="Your accounts">
      {accounts.map((account) => <article className="card account-card" key={account._id}>
        <div><span className="account-type">{account.type}</span><h2>{account.name}</h2></div>
        <strong>{formatCurrency(account.balance)}</strong>
        {account.name !== "Cash" && <button className="text-button danger-text" type="button" onClick={() => setPendingDelete(account)}>Remove account</button>}
      </article>)}
    </section>
    <section className="card account-form-card"><h2 className="form-title">Add an account</h2>
      <p className="muted-copy">Each transaction updates the selected account's calculated balance.</p>
      <form className="budget-form" onSubmit={handleCreate}>
        <label>Account name<input required minLength="2" maxLength="60" value={form.name} placeholder="Everyday bank"
          onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
        <label>Type<select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}>
          <option>Cash</option><option>Bank</option><option>Card</option>
        </select></label>
        <label>Opening balance (₹)<input type="number" step="0.01" value={form.openingBalance}
          onChange={(event) => setForm({ ...form, openingBalance: event.target.value })} /></label>
        <button className="btn btn-primary" type="submit">Add account</button>
      </form>
    </section>
  </div>;
}

export default Accounts;
