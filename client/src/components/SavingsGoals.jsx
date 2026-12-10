// SavingsGoals.jsx: create savings targets and update progress as money is set aside.
import { useEffect, useState } from "react";
import { createGoal, deleteGoal, getGoals, updateGoal } from "../services/planningService";
import { formatCurrency } from "../utils/helpers";
import ConfirmDialog from "./ConfirmDialog";
import toast from "react-hot-toast";

function SavingsGoals() {
  const [goals, setGoals] = useState([]);
  const [form, setForm] = useState({ name: "", targetAmount: "", savedAmount: "0", targetDate: "" });
  const [progress, setProgress] = useState({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pendingDelete, setPendingDelete] = useState(null);

  useEffect(() => {
    let active = true;
    getGoals().then((items) => { if (active) setGoals(items); })
      .catch(() => { if (active) setError("Could not load savings goals."); });
    return () => { active = false; };
  }, []);

  async function handleCreate(event) {
    event.preventDefault();
    setMessage(""); setError("");
    try {
      const created = await createGoal({ ...form, targetAmount: Number(form.targetAmount), savedAmount: Number(form.savedAmount) });
      setGoals((current) => [created, ...current]);
      setForm({ name: "", targetAmount: "", savedAmount: "0", targetDate: "" });
      setMessage("Savings goal created.");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not create that goal.");
    }
  }

  async function handleProgress(goal) {
    setMessage(""); setError("");
    try {
      const savedAmount = Number(progress[goal._id] ?? goal.savedAmount);
      const updated = await updateGoal(goal._id, {
        name: goal.name, targetAmount: goal.targetAmount, savedAmount, targetDate: goal.targetDate || "",
      });
      setGoals((current) => current.map((item) => item._id === updated._id ? updated : item));
      setMessage(`${goal.name} progress updated.`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not update progress.");
    }
  }

  async function handleDelete() {
    if (!pendingDelete) return;
    setError("");
    try {
      await deleteGoal(pendingDelete._id);
      setGoals((current) => current.filter((item) => item._id !== pendingDelete._id));
      toast.success("Savings goal deleted.");
      setPendingDelete(null);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not remove that goal.");
    }
  }

  return (
    <section className="card plan-card" aria-labelledby="goals-heading">
      <ConfirmDialog open={Boolean(pendingDelete)} title="Delete this savings goal?"
        message={pendingDelete ? `“${pendingDelete.name}” will be removed.` : ""}
        confirmLabel="Delete goal" onCancel={() => setPendingDelete(null)} onConfirm={handleDelete} />
      <div className="section-heading"><div><p className="eyebrow">SAVE WITH PURPOSE</p><h2 id="goals-heading">Savings goals</h2></div></div>
      {error && <p className="error-banner" role="alert">{error}</p>}
      {message && <p className="success-message" role="status">{message}</p>}
      <form className="goal-form" onSubmit={handleCreate}>
        <label>Goal name<input required minLength="2" maxLength="80" value={form.name} placeholder="Emergency fund"
          onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
        <label>Target (₹)<input required type="number" min="1" step="1" value={form.targetAmount} placeholder="50000"
          onChange={(event) => setForm({ ...form, targetAmount: event.target.value })} /></label>
        <label>Already saved (₹)<input type="number" min="0" step="1" value={form.savedAmount}
          onChange={(event) => setForm({ ...form, savedAmount: event.target.value })} /></label>
        <label>Target date (optional)<input type="date" value={form.targetDate}
          onChange={(event) => setForm({ ...form, targetDate: event.target.value })} /></label>
        <button className="btn btn-primary" type="submit">Add goal</button>
      </form>
      {goals.length === 0 ? <p className="empty-state">Create a goal to see your savings progress here.</p> : (
        <div className="goal-list">
          {goals.map((goal) => {
            const percent = goal.targetAmount ? (goal.savedAmount / goal.targetAmount) * 100 : 0;
            return <article className="goal-row" key={goal._id}>
              <div className="budget-heading"><strong>{goal.name}</strong>
                <span>{formatCurrency(goal.savedAmount)} of {formatCurrency(goal.targetAmount)}</span></div>
              <div className="progress-track" role="progressbar" aria-label={`${goal.name} savings progress`}
                aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.min(Math.round(percent), 100)}>
                <div className="progress-fill goal-fill" style={{ width: `${Math.min(percent, 100)}%` }} />
              </div>
              <div className="goal-actions">
                <label>Saved amount (₹)<input type="number" min="0" step="1" value={progress[goal._id] ?? goal.savedAmount}
                  onChange={(event) => setProgress({ ...progress, [goal._id]: event.target.value })} /></label>
                {goal.targetDate && <span className="muted-copy">Target: {goal.targetDate}</span>}
                <button className="btn btn-secondary" type="button" onClick={() => handleProgress(goal)}>Update progress</button>
                <button className="text-button danger-text" type="button" onClick={() => setPendingDelete(goal)}>Delete</button>
              </div>
              <p className="budget-status">{Math.round(percent)}% complete{percent >= 100 ? " · Goal reached!" : ""}</p>
            </article>;
          })}
        </div>
      )}
    </section>
  );
}

export default SavingsGoals;
