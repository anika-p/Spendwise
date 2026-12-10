// recurringController.js: stores schedules and creates an ordinary transaction when one is due.
import Account from "../models/Account.js";
import RecurringTransaction from "../models/RecurringTransaction.js";
import Transaction from "../models/Transaction.js";

function advanceDate(dateText, frequency) {
  const [year, month, day] = dateText.split("-").map(Number);
  if (frequency === "Weekly") {
    const next = new Date(Date.UTC(year, month - 1, day + 7));
    return next.toISOString().slice(0, 10);
  }
  const nextMonth = new Date(Date.UTC(year, month, 1));
  const lastDay = new Date(Date.UTC(nextMonth.getUTCFullYear(), nextMonth.getUTCMonth() + 1, 0)).getUTCDate();
  nextMonth.setUTCDate(Math.min(day, lastDay));
  return nextMonth.toISOString().slice(0, 10);
}

export async function processDueRecurring(userId = null) {
  const today = new Date().toISOString().slice(0, 10);
  const criteria = { active: true, nextRun: { $lte: today } };
  if (userId) criteria.userId = userId;
  const schedules = await RecurringTransaction.find(criteria);
  let createdCount = 0;
  for (const schedule of schedules) {
    let nextRun = schedule.nextRun;
    let runs = 0;
    while (nextRun <= today && runs < 60) {
      const exists = await Transaction.exists({ recurringId: schedule._id, recurringDate: nextRun });
      if (!exists) {
        await Transaction.create({
          userId: schedule.userId,
          accountId: schedule.accountId,
          recurringId: schedule._id,
          recurringDate: nextRun,
          description: schedule.description,
          amount: schedule.amount,
          type: schedule.type,
          category: schedule.category,
          date: nextRun,
        });
        createdCount += 1;
      }
      nextRun = advanceDate(nextRun, schedule.frequency);
      runs += 1;
    }
    // Move the schedule forward so a later check cannot duplicate its transactions.
    await RecurringTransaction.updateOne({ _id: schedule._id, nextRun: schedule.nextRun }, { nextRun });
  }
  return createdCount;
}

// GET /api/recurring -> schedules after creating any occurrences that are due today.
export async function getRecurring(req, res) {
  await processDueRecurring(req.user._id);
  const schedules = await RecurringTransaction.find({ userId: req.user._id }).sort({ nextRun: 1 });
  return res.status(200).json(schedules);
}

// POST /api/recurring -> add a schedule and immediately process it if it is already due.
export async function createRecurring(req, res) {
  const { description, amount, type, category, accountId, frequency, nextRun } = req.body || {};
  const account = await Account.findOne({ _id: accountId, userId: req.user._id });
  if (!account || typeof description !== "string" || description.trim().length < 3 ||
      !Number.isFinite(amount) || amount <= 0 || !["Income", "Expense"].includes(type) ||
      typeof category !== "string" || !category.trim() || !["Weekly", "Monthly"].includes(frequency) ||
      typeof nextRun !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(nextRun)) {
    return res.status(400).json({ message: "Complete the transaction details, account, frequency, and next date" });
  }
  const schedule = await RecurringTransaction.create({
    userId: req.user._id, accountId, description, amount, type, category, frequency, nextRun,
  });
  await processDueRecurring(req.user._id);
  return res.status(201).json(schedule);
}

// PATCH /api/recurring/:id -> pause or resume an owned schedule.
export async function updateRecurring(req, res) {
  const { active } = req.body || {};
  if (typeof active !== "boolean") return res.status(400).json({ message: "Active must be true or false" });
  const schedule = await RecurringTransaction.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id }, { active }, { returnDocument: "after" }
  );
  if (!schedule) return res.status(404).json({ message: "Recurring transaction not found" });
  return res.status(200).json(schedule);
}

// DELETE /api/recurring/:id -> remove an owned schedule; prior transactions stay in history.
export async function deleteRecurring(req, res) {
  const schedule = await RecurringTransaction.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!schedule) return res.status(404).json({ message: "Recurring transaction not found" });
  return res.status(200).json({ message: "Recurring schedule deleted", id: schedule._id });
}

// POST /api/recurring/process-due -> process only this user's schedules for immediate demos.
export async function runDue(req, res) {
  const created = await processDueRecurring(req.user._id);
  return res.status(200).json({ message: "Due schedules checked", created });
}
