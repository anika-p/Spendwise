// planningController.js: keeps monthly budgets and savings goals inside the signed-in account.
import Budget from "../models/Budget.js";
import SavingsGoal from "../models/SavingsGoal.js";

const validMonth = (month) => typeof month === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(month);

// GET /api/budgets?month=YYYY-MM -> this user's budget limits for that month.
export async function getBudgets(req, res) {
  const month = req.query.month;
  if (!validMonth(month)) return res.status(400).json({ message: "Choose a month in YYYY-MM format" });
  const budgets = await Budget.find({ userId: req.user._id, month }).sort({ category: 1 });
  return res.status(200).json(budgets);
}

// PUT /api/budgets -> add or change one category's limit for a month.
export async function saveBudget(req, res) {
  const { month, category, monthlyLimit } = req.body || {};
  if (!validMonth(month) || typeof category !== "string" || !category.trim() ||
      !Number.isFinite(monthlyLimit) || monthlyLimit <= 0) {
    return res.status(400).json({ message: "Enter a month, category, and positive monthly limit" });
  }
  const budget = await Budget.findOneAndUpdate(
    { userId: req.user._id, month, category: category.trim() },
    { $set: { monthlyLimit } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );
  return res.status(200).json(budget);
}

// GET /api/goals -> show only goals created by the signed-in user.
export async function getGoals(req, res) {
  const goals = await SavingsGoal.find({ userId: req.user._id }).sort({ createdAt: -1 });
  return res.status(200).json(goals);
}

// POST /api/goals -> create a target and its starting saved amount.
export async function createGoal(req, res) {
  const { name, targetAmount, savedAmount = 0, targetDate = "" } = req.body || {};
  if (typeof name !== "string" || name.trim().length < 2 ||
      !Number.isFinite(targetAmount) || targetAmount <= 0 ||
      !Number.isFinite(savedAmount) || savedAmount < 0 ||
      (targetDate && !/^\d{4}-\d{2}-\d{2}$/.test(targetDate))) {
    return res.status(400).json({ message: "Enter a goal name, positive target, valid saved amount, and optional date" });
  }
  const goal = await SavingsGoal.create({ userId: req.user._id, name, targetAmount, savedAmount, targetDate });
  return res.status(201).json(goal);
}

// PATCH /api/goals/:id -> update progress only when this user owns the goal.
export async function updateGoal(req, res) {
  const { name, targetAmount, savedAmount, targetDate } = req.body || {};
  if (typeof name !== "string" || name.trim().length < 2 ||
      !Number.isFinite(targetAmount) || targetAmount <= 0 ||
      !Number.isFinite(savedAmount) || savedAmount < 0 ||
      (targetDate && !/^\d{4}-\d{2}-\d{2}$/.test(targetDate))) {
    return res.status(400).json({ message: "Enter a goal name, positive target, valid saved amount, and optional date" });
  }
  const goal = await SavingsGoal.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { name: name.trim(), targetAmount, savedAmount, targetDate },
    { returnDocument: "after", runValidators: true }
  );
  if (!goal) return res.status(404).json({ message: "Savings goal not found" });
  return res.status(200).json(goal);
}

// DELETE /api/goals/:id -> remove only a goal owned by this user.
export async function deleteGoal(req, res) {
  const goal = await SavingsGoal.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!goal) return res.status(404).json({ message: "Savings goal not found" });
  return res.status(200).json({ message: "Savings goal deleted", id: goal._id });
}
