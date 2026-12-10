// Each controller handles one HTTP request for the signed-in user's transactions.
import Transaction from "../models/Transaction.js";
import Account from "../models/Account.js";
import { ensureDefaultAccount } from "./accountController.js";

// GET /api/transactions -> 200 and only this user's transactions, newest first.
export async function getTransactions(req, res) {
  const { all, ...query } = req.query;
  const allowedSorts = new Set(["date", "amount", "description", "category", "createdAt"]);
  const filters = { userId: req.user._id };
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;
  const validDate = (value) => datePattern.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
  if (query.type && !["Income", "Expense"].includes(query.type)) return res.status(400).json({ message: "Choose Income or Expense" });
  if (query.month && !/^\d{4}-(0[1-9]|1[0-2])$/.test(query.month)) return res.status(400).json({ message: "Choose a month in YYYY-MM format" });
  if ((query.dateFrom && !validDate(query.dateFrom)) || (query.dateTo && !validDate(query.dateTo)) ||
      (query.dateFrom && query.dateTo && query.dateFrom > query.dateTo)) {
    return res.status(400).json({ message: "Enter a valid date range" });
  }
  if (["Income", "Expense"].includes(query.type)) filters.type = query.type;
  if (query.category) filters.category = query.category;
  if (query.accountId) filters.accountId = query.accountId;
  if (query.month && /^\d{4}-(0[1-9]|1[0-2])$/.test(query.month)) filters.date = { $regex: `^${query.month}` };
  const dateFrom = query.dateFrom || (query.month ? `${query.month}-01` : "");
  const dateTo = query.dateTo || (query.month ? `${query.month}-31` : "");
  if (dateFrom || dateTo) {
    filters.date = { ...(dateFrom ? { $gte: dateFrom } : {}), ...(dateTo ? { $lte: dateTo } : {}) };
  }
  const minAmount = query.minAmount === undefined || query.minAmount === "" ? null : Number(query.minAmount);
  const maxAmount = query.maxAmount === undefined || query.maxAmount === "" ? null : Number(query.maxAmount);
  if (minAmount !== null || maxAmount !== null) {
    if ((minAmount !== null && (!Number.isFinite(minAmount) || minAmount < 0)) ||
        (maxAmount !== null && (!Number.isFinite(maxAmount) || maxAmount < 0)) ||
        (minAmount !== null && maxAmount !== null && minAmount > maxAmount)) {
      return res.status(400).json({ message: "Enter a valid amount range" });
    }
    filters.amount = { ...(minAmount !== null ? { $gte: minAmount } : {}), ...(maxAmount !== null ? { $lte: maxAmount } : {}) };
  }
  if (query.search) filters.description = { $regex: query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };

  const sortBy = allowedSorts.has(query.sortBy) ? query.sortBy : "date";
  const sortOrder = query.sortOrder === "asc" ? 1 : -1;
  const sort = { [sortBy]: sortOrder, createdAt: -1 };
  if (all === "true") {
    const transactions = await Transaction.find(filters).sort(sort);
    return res.status(200).json(transactions);
  }

  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(query.limit, 10) || 10));
  const [data, total] = await Promise.all([
    Transaction.find(filters).populate("accountId", "name type").sort(sort).skip((page - 1) * limit).limit(limit),
    Transaction.countDocuments(filters),
  ]);
  return res.status(200).json({ data, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
}

// GET /api/transactions/export.csv -> a downloadable CSV with the same filters as the list.
export async function exportTransactions(req, res) {
  const filters = { userId: req.user._id };
  const query = req.query;
  if (["Income", "Expense"].includes(query.type)) filters.type = query.type;
  if (query.category) filters.category = query.category;
  if (query.accountId) filters.accountId = query.accountId;
  const from = query.dateFrom || (query.month ? `${query.month}-01` : "");
  const to = query.dateTo || (query.month ? `${query.month}-31` : "");
  if (from || to) filters.date = { ...(from ? { $gte: from } : {}), ...(to ? { $lte: to } : {}) };
  const min = query.minAmount === undefined || query.minAmount === "" ? null : Number(query.minAmount);
  const max = query.maxAmount === undefined || query.maxAmount === "" ? null : Number(query.maxAmount);
  if ((min !== null && (!Number.isFinite(min) || min < 0)) || (max !== null && (!Number.isFinite(max) || max < 0)) ||
      (min !== null && max !== null && min > max)) return res.status(400).json({ message: "Enter a valid amount range" });
  if (min !== null || max !== null) filters.amount = { ...(min !== null ? { $gte: min } : {}), ...(max !== null ? { $lte: max } : {}) };
  if (query.search) filters.description = { $regex: query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
  const rows = await Transaction.find(filters).populate("accountId", "name").sort({ date: -1, createdAt: -1 }).lean();
  const cell = (value) => {
    const safeValue = /^[=+@-]/.test(String(value)) ? `'${value}` : String(value ?? "");
    return `"${safeValue.replaceAll('"', '""')}"`;
  };
  const lines = [
    ["Date", "Description", "Type", "Category", "Amount", "Account", "Notes"].map(cell).join(","),
    ...rows.map((row) => [row.date, row.description, row.type, row.category, row.amount, row.accountId?.name || "", row.notes].map(cell).join(",")),
  ];
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", 'attachment; filename="spendwise-transactions.csv"');
  return res.status(200).send(`\uFEFF${lines.join("\r\n")}`);
}

// GET /api/transactions/:id -> 200 for this user's record, or 404 otherwise.
export async function getTransaction(req, res) {
  const transaction = await Transaction.findOne({ _id: req.params.id, userId: req.user._id });
  if (!transaction) return res.status(404).json({ message: "Transaction not found" });
  return res.status(200).json(transaction);
}

// POST /api/transactions -> 201 and a record owned by the signed-in user.
export async function createTransaction(req, res) {
  const { description, amount, type, category, date, notes, accountId } = req.body || {};
  let account;
  if (accountId) account = await Account.findOne({ _id: accountId, userId: req.user._id });
  else account = await ensureDefaultAccount(req.user._id);
  if (!account) return res.status(400).json({ message: "Choose one of your accounts" });
  const transaction = await Transaction.create({
    userId: req.user._id,
    accountId: account._id,
    description,
    amount,
    type,
    category,
    date,
    notes,
  });
  res.status(201).json(transaction);
}

// PUT /api/transactions/:id -> 200 for an updated owned record, or 404 otherwise.
export async function updateTransaction(req, res) {
  const { description, amount, type, category, date, notes, accountId } = req.body || {};
  const update = { description, amount, type, category, date, notes };
  if (accountId) {
    const account = await Account.findOne({ _id: accountId, userId: req.user._id });
    if (!account) return res.status(400).json({ message: "Choose one of your accounts" });
    update.accountId = account._id;
  }
  const transaction = await Transaction.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    update,
    { returnDocument: "after", runValidators: true }
  );
  if (!transaction) return res.status(404).json({ message: "Transaction not found" });
  return res.status(200).json(transaction);
}

// DELETE /api/transactions/:id -> 200 only when this user owns the record.
export async function deleteTransaction(req, res) {
  const transaction = await Transaction.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id,
  });
  if (!transaction) return res.status(404).json({ message: "Transaction not found" });
  return res.status(200).json({ message: "Transaction deleted", id: transaction._id });
}
