// Recurring.jsx: create weekly or monthly schedules such as rent and salary.
import { useEffect, useState } from "react";
import { CATEGORIES } from "../utils/constants";
import { getToday, formatCurrency } from "../utils/helpers";
import { createRecurring, deleteRecurring, getRecurring, processDueRecurring, updateRecurring } from "../services/recurringService";
import { getAccounts } from "../services/accountService";
import ConfirmDialog from "../components/ConfirmDialog";
import toast from "react-hot-toast";

const EMPTY = { description: "", amount: "", type: "Expense", category: "Bills", accountId: "", frequency: "Monthly", nextRun: getToday() };

function Recurring() {
  const [schedules, setSchedules] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pendingDelete, setPendingDelete] = useState(null);

  async function load() {
    try {
      const [items, accountItems] = await Promise.all([getRecurring(), getAccounts()]);
      setSchedules(items); setAccounts(accountItems);
      setForm((current) => ({ ...current, accountId: current.accountId || accountItems[0]?._id || "" }));
    } catch { setError("Could not load recurring transactions."); }
  }

  useEffect(() => {
    document.title = "Recurring transactions | SpendWise";
    Promise.all([getRecurring(), getAccounts()])
      .then(([items, accountItems]) => { setSchedules(items); setAccounts(accountItems); setForm((current) => ({ ...current, accountId: accountItems[0]?._id || "" })); })
      .catch(() => setError("Could not load recurring transactions."));
  }, []);

  async function handleCreate(event) {
    event.preventDefault(); setError(""); setMessage("");
    try {
      await createRecurring({ ...form, amount: Number(form.amount) });
      toast.success("Recurring schedule saved.");
      setForm({ ...EMPTY, accountId: accounts[0]?._id || "" });
      setMessage("Recurring schedule saved."); await load();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not create this schedule.");
    }
  }

  async function handleToggle(schedule) {
    try {
      const updated = await updateRecurring(schedule._id, { active: !schedule.active });
      setSchedules((current) => current.map((item) => item._id === updated._id ? updated : item));
      toast.success(updated.active ? "Schedule resumed." : "Schedule paused.");
    } catch (requestError) { setError(requestError.response?.data?.message || "Could not update this schedule."); }
  }

  async function handleDelete() {
    if (!pendingDelete) return;
    try { await deleteRecurring(pendingDelete._id); setSchedules((current) => current.filter((item) => item._id !== pendingDelete._id)); setPendingDelete(null); toast.success("Schedule deleted."); }
    catch (requestError) { setError(requestError.response?.data?.message || "Could not remove this schedule."); }
  }

  async function handleRunDue() {
    try {
      const result = await processDueRecurring();
      setMessage(`${result.created} due transaction${result.created === 1 ? "" : "s"} added.`);
      await load();
    } catch (requestError) { setError(requestError.response?.data?.message || "Could not check due schedules."); }
  }

  return <div>
    <ConfirmDialog open={Boolean(pendingDelete)} title="Delete this schedule?"
      message={pendingDelete ? `“${pendingDelete.description}” will stop creating future transactions.` : ""}
      confirmLabel="Delete schedule" onCancel={() => setPendingDelete(null)} onConfirm={handleDelete} />
    <div className="page-header"><div><p className="eyebrow">AUTOMATE REPEATED ITEMS</p><h1 className="page-title">Recurring transactions</h1></div>
      <button className="btn btn-secondary" type="button" onClick={handleRunDue}>Check due now</button></div>
    <p className="muted-copy">Due items become regular transactions automatically each day. You can also check due items now.</p>
    {error && <p className="error-banner" role="alert">{error}</p>}
    {message && <p className="success-message" role="status">{message}</p>}
    <section className="card account-form-card"><h2 className="form-title">Add a schedule</h2>
      <form className="goal-form" onSubmit={handleCreate}>
        <label>Description<input required minLength="3" maxLength="100" value={form.description} placeholder="Monthly rent"
          onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
        <label>Amount (₹)<input required type="number" min="0.01" step="0.01" value={form.amount}
          onChange={(event) => setForm({ ...form, amount: event.target.value })} /></label>
        <label>Type<select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}>
          <option>Expense</option><option>Income</option>
        </select></label>
        <label>Category<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
          {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
        </select></label>
        <label>Account<select required value={form.accountId} onChange={(event) => setForm({ ...form, accountId: event.target.value })}>
          {accounts.map((account) => <option key={account._id} value={account._id}>{account.name}</option>)}
        </select></label>
        <label>Repeats<select value={form.frequency} onChange={(event) => setForm({ ...form, frequency: event.target.value })}>
          <option>Weekly</option><option>Monthly</option>
        </select></label>
        <label>Next date<input required type="date" value={form.nextRun} onChange={(event) => setForm({ ...form, nextRun: event.target.value })} /></label>
        <button className="btn btn-primary" type="submit">Save schedule</button>
      </form>
    </section>
    <section className="card plan-card"><h2 className="form-title">Your schedules</h2>
      {schedules.length === 0 ? <p className="empty-state">No recurring transactions yet.</p> : <div className="schedule-list">
        {schedules.map((schedule) => <article className="schedule-row" key={schedule._id}>
          <div><strong>{schedule.description}</strong><p className="muted-copy">{schedule.frequency} · {schedule.category} · next {schedule.nextRun}</p></div>
          <strong>{schedule.type === "Income" ? "+" : "−"}{formatCurrency(schedule.amount)}</strong>
          <span className={`badge ${schedule.active ? "income" : "expense"}`}>{schedule.active ? "Active" : "Paused"}</span>
          <button className="btn btn-secondary" type="button" onClick={() => handleToggle(schedule)}>{schedule.active ? "Pause" : "Resume"}</button>
          <button className="text-button danger-text" type="button" onClick={() => setPendingDelete(schedule)}>Delete</button>
        </article>)}
      </div>}
    </section>
  </div>;
}

export default Recurring;
