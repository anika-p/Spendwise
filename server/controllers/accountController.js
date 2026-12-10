// accountController.js: calculates each account's balance from its opening value and transactions.
import Account from "../models/Account.js";
import Transaction from "../models/Transaction.js";

export async function ensureDefaultAccount(userId) {
  let account = await Account.findOne({ userId, name: "Cash" });
  if (!account) account = await Account.create({ userId, name: "Cash", type: "Cash", openingBalance: 0 });
  // Older records from before accounts existed belong to the starter Cash account.
  await Transaction.updateMany({ userId, accountId: null }, { accountId: account._id });
  return account;
}

// GET /api/accounts -> account list with balances calculated from saved transactions.
export async function getAccounts(req, res) {
  await ensureDefaultAccount(req.user._id);
  const accounts = await Account.find({ userId: req.user._id }).sort({ createdAt: 1 });
  const totals = await Transaction.aggregate([
    { $match: { userId: req.user._id, accountId: { $ne: null } } },
    { $group: {
      _id: "$accountId",
      income: { $sum: { $cond: [{ $eq: ["$type", "Income"] }, "$amount", 0] } },
      expense: { $sum: { $cond: [{ $eq: ["$type", "Expense"] }, "$amount", 0] } },
    } },
  ]);
  const totalsByAccount = new Map(totals.map((item) => [String(item._id), item]));
  return res.status(200).json(accounts.map((account) => {
    const total = totalsByAccount.get(String(account._id)) || { income: 0, expense: 0 };
    return { ...account.toObject(), balance: account.openingBalance + total.income - total.expense };
  }));
}

// POST /api/accounts -> create an account owned by the signed-in user.
export async function createAccount(req, res) {
  const { name, type, openingBalance = 0 } = req.body || {};
  if (typeof name !== "string" || name.trim().length < 2 || !["Cash", "Bank", "Card"].includes(type) ||
      !Number.isFinite(openingBalance)) {
    return res.status(400).json({ message: "Enter an account name, type, and opening balance" });
  }
  const account = await Account.create({ userId: req.user._id, name: name.trim(), type, openingBalance });
  return res.status(201).json({ ...account.toObject(), balance: openingBalance });
}

// DELETE /api/accounts/:id -> accounts with transaction history cannot be removed.
export async function deleteAccount(req, res) {
  const account = await Account.findOne({ _id: req.params.id, userId: req.user._id });
  if (!account) return res.status(404).json({ message: "Account not found" });
  const hasTransactions = await Transaction.exists({ accountId: account._id, userId: req.user._id });
  if (hasTransactions) return res.status(409).json({ message: "Move or delete this account's transactions first" });
  if (account.name === "Cash") return res.status(400).json({ message: "The starter Cash account cannot be removed" });
  await account.deleteOne();
  return res.status(200).json({ message: "Account deleted", id: account._id });
}
